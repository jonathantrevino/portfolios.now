package main

import (
	"context"
	"encoding/json"
	"errors"
	"log"
	"os"
	"os/signal"
	"path/filepath"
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
	log.Println("browser started", queueURL)

	defer stopBrowser()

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
			if !processMessage(ctx, browserCtx, q, aws.ToString(msg.Body)) {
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

func processMessage(ctx context.Context, browserCtx context.Context, q *db.Queries, body string) bool {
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

	sub, err := q.GetSubmission(ctx, id)
	if err != nil {
		log.Printf("loading %s: %v", m.SubmissionID, err)
		return errors.Is(err, pgx.ErrNoRows)
	}

	if sub.Status != "queued" {
		log.Printf("%s is already %s, skipping", m.SubmissionID, sub.Status)
		return true
	}

	// simulate processes
	setStatus(ctx, q, id, "scanning")
	// TODO: Store finalURL
	finalURL, err := pipeline.Verify(ctx, sub.Url)
	if err != nil {
		setStatus(ctx, q, id, "failed")
		return true
	}

	setStatus(ctx, q, id, "capturing")
	shots, err := pipeline.Capture(browserCtx, finalURL)
	if err != nil {
		log.Printf("%s capture failed: %v", m.SubmissionID, err)
		setStatus(ctx, q, id, "failed")
		return true
	}

	// Temporary: save to disk until the S3 upload is built.
	dir := filepath.Join("tmp", "screenshots")
	if err := os.MkdirAll(dir, 0o755); err != nil {
		log.Printf("making screenshot folder: %v", err)
	}
	os.WriteFile(filepath.Join(dir, m.SubmissionID+"-desktop.png"), shots.Desktop, 0o644)
	os.WriteFile(filepath.Join(dir, m.SubmissionID+"-mobile.png"), shots.Mobile, 0o644)
	log.Printf("%s screenshots saved", m.SubmissionID)

	setStatus(ctx, q, id, "ready_for_review")
	log.Printf("%s done", m.SubmissionID)
	time.Sleep(3 * time.Second)

	return true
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
