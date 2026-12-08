package main

import (
	"context"
	"encoding/json"
	"errors"
	"log"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/aws/aws-sdk-go-v2/aws"
	"github.com/aws/aws-sdk-go-v2/config"
	"github.com/aws/aws-sdk-go-v2/service/sqs"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgtype"
	"github.com/joho/godotenv"
	"github.com/jonathantrevino/portfolios.now/apps/api/internal/database"
	"github.com/jonathantrevino/portfolios.now/apps/api/internal/db"
	"github.com/jonathantrevino/portfolios.now/apps/api/internal/pipeline"
	"github.com/jonathantrevino/portfolios.now/apps/api/internal/storage"
	"github.com/jonathantrevino/portfolios.now/apps/api/internal/submit"
)

func main() {
	if err := run(); err != nil {
		log.Fatal(err)
	}
}

func run() error {
	_ = godotenv.Load()

	// Stop cleanly on Ctrl+C locally, or when ECS stops the task.
	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer stop()

	queueURL := os.Getenv("SQS_SUBMIT_QUEUE_URL")
	if queueURL == "" {
		return errors.New("SQS_SUBMIT_QUEUE_URL is required")
	}

	dbURL := os.Getenv("DATABASE_URL")
	if dbURL == "" {
		return errors.New("DATABASE_URL is required")
	}
	pool, err := database.Connect(ctx, dbURL)
	if err != nil {
		return err
	}
	defer pool.Close()
	q := db.New(pool)

	awsCfg, err := config.LoadDefaultConfig(ctx)
	if err != nil {
		return err
	}
	client := sqs.NewFromConfig(awsCfg)

	log.Printf("submit worker listening on %s", queueURL)

	browserCtx, stopBrowser, err := pipeline.NewBrowser(ctx)
	if err != nil {
		return err
	}
	log.Println("browser started")

	defer stopBrowser()

	bucket := os.Getenv("S3_SCREENSHOT_BUCKET")
	if bucket == "" {
		return errors.New("S3_SCREENSHOT_BUCKET is required")
	}
	store := storage.New(awsCfg, bucket)

	d := deps{q: q, browserCtx: browserCtx, store: store}
	for {
		out, err := client.ReceiveMessage(ctx, &sqs.ReceiveMessageInput{
			QueueUrl:            aws.String(queueURL),
			MaxNumberOfMessages: 1,
			WaitTimeSeconds:     20,
		})
		if err != nil {
			if ctx.Err() != nil {
				log.Println("shutting down")
				return nil
			}
			log.Printf("receive failed: %v", err)
			continue
		}

		for _, msg := range out.Messages {
			log.Printf("got message: %s", aws.ToString(msg.Body))

			// (later: load the submission, run the pipeline)
			if !processMessage(ctx, d, aws.ToString(msg.Body)) {
				continue
			}

			_, err := client.DeleteMessage(ctx, &sqs.DeleteMessageInput{
				QueueUrl:      aws.String(queueURL),
				ReceiptHandle: msg.ReceiptHandle,
			})
			if err != nil {
				log.Printf("delete failed: %v", err)
			}
		}
	}
}

type submitMessage struct {
	SubmissionID string `json:"submission_id"`
}

type deps struct {
	q          *db.Queries
	browserCtx context.Context
	store      *storage.Store
}

func processMessage(ctx context.Context, d deps, body string) bool {
	var m submitMessage
	if err := json.Unmarshal([]byte(body), &m); err != nil {
		log.Printf("bad message body %q: %v", body, err)
		return true
	}

	var id pgtype.UUID
	if err := id.Scan(m.SubmissionID); err != nil {
		log.Printf("bad submission id %q", m.SubmissionID)
		return true
	}

	sub, err := d.q.GetSubmission(ctx, id)
	if err != nil {
		log.Printf("loading %s: %v", m.SubmissionID, err)
		return errors.Is(err, pgx.ErrNoRows)
	}

	if sub.Status != "queued" {
		log.Printf("%s is already %s, skipping", m.SubmissionID, sub.Status)
		return true
	}

	// simulate processes
	setStatus(ctx, d.q, id, "scanning")
	// TODO: Store finalURL
	finalURL, err := pipeline.Verify(ctx, sub.Url)
	if err != nil {
		log.Printf("%s verify failed: %v", m.SubmissionID, err)
		setFailed(ctx, d.q, id, "We couldn’t open your site. Check that it’s online and public.")
		return true
	}

	setStatus(ctx, d.q, id, "capturing")
	shots, err := pipeline.Capture(d.browserCtx, finalURL)
	if err != nil {
		log.Printf("%s capture failed: %v", m.SubmissionID, err)
		setStatus(ctx, d.q, id, "failed")
		return true
	}

	desktopKey := "submissions/" + m.SubmissionID + "/desktop.png"
	mobileKey := "submissions/" + m.SubmissionID + "/mobile.png"

	if err := d.store.Put(ctx, desktopKey, "image/png", shots.Desktop); err != nil {
		return retryLater(ctx, d.q, id, "uploading desktop screenshot", err)
	}
	if err := d.store.Put(ctx, mobileKey, "image/png", shots.Mobile); err != nil {
		return retryLater(ctx, d.q, id, "uploading mobile screenshot", err)
	}

	err = d.q.SetSubmissionScreenshots(ctx, db.SetSubmissionScreenshotsParams{
		ID:                   id,
		DesktopScreenshotKey: pgtype.Text{String: desktopKey, Valid: true},
		MobileScreenshotKey:  pgtype.Text{String: mobileKey, Valid: true},
	})
	if err != nil {
		return retryLater(ctx, d.q, id, "saving screenshot keys", err)
	}
	log.Printf("%s screenshots uploaded", m.SubmissionID)

	setStatus(ctx, d.q, id, "ready_for_review")
	log.Printf("%s done", m.SubmissionID)
	time.Sleep(3 * time.Second)

	return true
}

// retryLater puts the submission back to queued and keeps the message, so SQS delivers it again.
func retryLater(ctx context.Context, q *db.Queries, id pgtype.UUID, why string, err error) bool {
	log.Printf("retrying later, %s: %v", why, err)
	setStatus(ctx, q, id, submit.StatusQueued)
	return false
}

func setStatus(ctx context.Context, q *db.Queries, id pgtype.UUID, status string) {
	err := q.UpdateSubmissionStatus(ctx, db.UpdateSubmissionStatusParams{
		ID:     id,
		Status: status,
	})
	if err != nil {
		log.Printf("setting status %s: %v", status, err)
	}
}

func setFailed(ctx context.Context, q *db.Queries, id pgtype.UUID, reason string) {
	err := q.UpdateSubmissionStatus(ctx, db.UpdateSubmissionStatusParams{
		ID:     id,
		Status: submit.StatusFailed,
		Error:  pgtype.Text{String: reason, Valid: true},
	})
	if err != nil {
		log.Printf("setting failed: %v", err)
	}
}
