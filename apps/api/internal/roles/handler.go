package roles

import (
	"errors"
	"net/http"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/jonathantrevino/portfolios.now/apps/api/internal/config"
	"github.com/jonathantrevino/portfolios.now/apps/api/internal/db"
	"github.com/jonathantrevino/portfolios.now/apps/api/internal/httpx"
)

func RegisterRoutes(mux *http.ServeMux, pool *pgxpool.Pool, cfg config.Config) {
	q := db.New(pool)
	mux.HandleFunc("GET /roles", getRoles(q))
}

func getRoles(q *db.Queries) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		sub, err := q.GetRoles(r.Context())
		if errors.Is(err, pgx.ErrNoRows) {
			httpx.WriteError(w, http.StatusNotFound, "Submission not found")
			return
		}

		if err != nil {
			httpx.WriteError(w, http.StatusInternalServerError, "Couldn’t load roles.")
			return
		}

		httpx.WriteJSON(w, http.StatusOK, sub)
	}
}
