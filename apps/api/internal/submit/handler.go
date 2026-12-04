package submit

import (
	"encoding/json"
	"errors"
	"net/http"
	"net/url"
	"strings"

	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/jonathantrevino/portfolios.now/apps/api/internal/db"
	"github.com/jonathantrevino/portfolios.now/apps/api/internal/httpx"
)

func RegisterRoutes(mux *http.ServeMux, pool *pgxpool.Pool) {
	q := db.New(pool)
	mux.HandleFunc("POST /submit", createSubmission(q))
	mux.HandleFunc("POST /submit/verify", handleVerify)
}

// verify url is a valid link and website, avoid captcha screens
func handleVerify(w http.ResponseWriter, r *http.Request) {
	httpx.WriteJSON(w, http.StatusOK, map[string]string{"status": "ok"})
}

type createRequest struct {
	URL string `json:"url"`
}

func createSubmission(q *db.Queries) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {

		// 1mb
		r.Body = http.MaxBytesReader(w, r.Body, 1<<20)

		var req createRequest

		// missing url field
		if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
			httpx.WriteError(w, http.StatusBadRequest, "Send a JSON body with a url field.")
		}

		// noramlize url
		normalized, err := normalizeUrl(req.URL)
		if err != nil {
			httpx.WriteError(w, http.StatusUnprocessableEntity, err.Error())
		}

		sub, err := q.CreateSubmission(r.Context(), normalized)
		if err != nil {
			httpx.WriteError(w, http.StatusInternalServerError, "Couldn't save your submission. Try again.")
		}

		httpx.WriteJSON(w, http.StatusAccepted, map[string]any{
			"id":     sub.ID,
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
