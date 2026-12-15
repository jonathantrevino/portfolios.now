package submit

import (
	"encoding/json"
	"errors"
	"log"
	"net/http"
	"net/url"
	"strings"
	"time"

	"github.com/aws/aws-sdk-go-v2/aws"
	"github.com/aws/aws-sdk-go-v2/service/sqs"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgtype"
	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/jonathantrevino/portfolios.now/apps/api/internal/config"
	"github.com/jonathantrevino/portfolios.now/apps/api/internal/db"
	"github.com/jonathantrevino/portfolios.now/apps/api/internal/httpx"
)

const maxPerHour = 2

func RegisterRoutes(mux *http.ServeMux, pool *pgxpool.Pool, cfg config.Config) {
	log.Println("registering submit routes, including GET /submit/{id}")
	q := db.New(pool)
	mux.HandleFunc("POST /submit", createSubmission(q, cfg))
	mux.HandleFunc("POST /submit/verify", handleVerify)
	mux.HandleFunc("GET /submit/{id}", getSubmission(q))
	mux.HandleFunc("GET /submit/{id}/review", getReview(q, cfg))
}

// verify url is a valid link and website, avoid captcha screens
func handleVerify(w http.ResponseWriter, r *http.Request) {
	httpx.WriteJSON(w, http.StatusOK, map[string]string{"status": "ok"})
}

type createRequest struct {
	URL string `json:"url"`
}

func createSubmission(q *db.Queries, cfg config.Config) http.HandlerFunc {

	return func(w http.ResponseWriter, r *http.Request) {
		log.Printf("secret present: %t, matches: %t, client ip: %q",
			r.Header.Get("X-Internal-Secret") != "",
			r.Header.Get("X-Internal-Secret") == cfg.InternalSecret,
			r.Header.Get("X-Client-IP"))
		ip, err := clientIP(r, cfg.InternalSecret)
		if err != nil {
			httpx.WriteError(w, http.StatusForbidden, "Submissions must be made from portfolios.now")
			return
		}

		ipHash := hashIP(ip, cfg.IPHashSalt)

		count, err := q.CountRecentSubmissionsByIP(r.Context(), pgtype.Text{String: ipHash, Valid: true})
		if err != nil {
			httpx.WriteError(w, http.StatusServiceUnavailable, "We couldn't process your submission right now. Try again in a few minutes.")
			return
		}

		if count >= maxPerHour {
			w.Header().Set("Retry-After", "3600")
			httpx.WriteError(w, http.StatusTooManyRequests, "You've submitted several portfolios recently. Try again in an hour.")
			return
		}

		// 1mb
		r.Body = http.MaxBytesReader(w, r.Body, 1<<20)

		var req createRequest

		// missing url field
		if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
			httpx.WriteError(w, http.StatusBadRequest, "Send a JSON body with a url field.")
			return
		}

		// noramlize url
		normalized, err := normalizeUrl(req.URL)
		if err != nil {
			httpx.WriteError(w, http.StatusUnprocessableEntity, err.Error())
			return
		}

		sub, err := q.CreateSubmission(r.Context(), db.CreateSubmissionParams{
			Url:             normalized,
			SubmitterIpHash: pgtype.Text{String: ipHash, Valid: true},
		})
		if err != nil {
			httpx.WriteError(w, http.StatusInternalServerError, "Couldn't save your submission. Try again.")
			return
		}

		msg, _ := json.Marshal(map[string]any{"submission_id": sub.ID})
		_, err = cfg.SQS.SendMessage(r.Context(), &sqs.SendMessageInput{
			QueueUrl:    aws.String(cfg.SubmitQueueURL),
			MessageBody: aws.String(string(msg)),
		})
		if err != nil {
			log.Printf("submit: sending %v to queue: %v", sub.ID, err)
		}

		httpx.WriteJSON(w, http.StatusAccepted, map[string]any{
			"id":     sub.ID,
			"url":    sub.Url,
			"status": sub.Status,
		})
	}

}

func normalizeUrl(raw string) (string, error) {
	raw = strings.TrimSpace(raw)
	if raw == "" {
		return "", errors.New("Enter your portfolio URL.")
	}
	if !strings.Contains(raw, "://") {
		raw = "https://" + raw
	}

	u, err := url.Parse(raw)
	if err != nil || u.Host == "" {
		return "", errors.New("That doesn’t look like a valid URL.")
	}
	if u.Scheme != "http" && u.Scheme != "https" {
		return "", errors.New("Use an http or https address.")
	}
	if !strings.Contains(u.Hostname(), ".") {
		return "", errors.New("Include the full domain, like yourname.com.")
	}

	u.Host = strings.ToLower(u.Host)
	u.Fragment = ""
	u.RawQuery = ""
	u.Path = strings.TrimSuffix(u.Path, "/")
	return u.String(), nil
}

func getSubmission(q *db.Queries) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		var id pgtype.UUID

		if err := id.Scan(r.PathValue("id")); err != nil {
			httpx.WriteError(w, http.StatusNotFound, "Submission not found")
			return
		}

		sub, err := q.GetSubmission(r.Context(), id)
		if errors.Is(err, pgx.ErrNoRows) {
			httpx.WriteError(w, http.StatusNotFound, "Submission not found")
			return
		}

		if err != nil {
			log.Printf("submit: loading %s: %v", r.PathValue("id"), err)
			httpx.WriteError(w, http.StatusInternalServerError, "Couldn’t load your submission.")
			return
		}

		httpx.WriteJSON(w, http.StatusOK, map[string]any{
			"id":     sub.ID,
			"status": sub.Status,
			"error":  sub.Error,
		})
	}
}

func getReview(q *db.Queries, cfg config.Config) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		var id pgtype.UUID

		if err := id.Scan(r.PathValue("id")); err != nil {
			httpx.WriteError(w, http.StatusNotFound, "Submission not found")
			return
		}

		sub, err := q.ReviewSubmission(r.Context(), id)
		if errors.Is(err, pgx.ErrNoRows) {
			httpx.WriteError(w, http.StatusNotFound, "Submission not found")
			return
		}

		if err != nil {
			log.Printf("submit: loading %s: %v", r.PathValue("id"), err)
			httpx.WriteError(w, http.StatusInternalServerError, "Couldn’t load your submission.")
			return
		}

		// presign screenshots for 15 minutes
		desktopScreenshotKey, err := cfg.Store.PresignGet(r.Context(), sub.DesktopScreenshotKey.String, 15*time.Minute)
		if err != nil {
			log.Printf("review %s: %v", r.PathValue("id"), err)
			httpx.WriteError(w, http.StatusInternalServerError, "Couldn’t load your screenshots.")
			return
		}

		mobileScreenshotKey, err := cfg.Store.PresignGet(r.Context(), sub.MobileScreenshotKey.String, 15*time.Minute)
		if err != nil {
			log.Printf("review %s: %v", r.PathValue("id"), err)
			httpx.WriteError(w, http.StatusInternalServerError, "Couldn’t load your screenshots.")
			return
		}

		httpx.WriteJSON(w, http.StatusOK, map[string]any{
			"id":                     sub.ID,
			"url":                    sub.Url,
			"status":                 sub.Status,
			"error":                  sub.Error,
			"name":                   sub.Name,
			"company":                sub.Company,
			"desktop_screenshot_key": desktopScreenshotKey,
			"mobile_screenshot_key":  mobileScreenshotKey,
		})
	}
}
