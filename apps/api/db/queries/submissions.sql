-- name: CreateSubmission :one
INSERT INTO submissions (url)
VALUES ($1)
RETURNING id, status, created_at;

-- name: GetSubmission :one
SELECT id, url, status, error, name, role, company, created_at, updated_at
FROM submissions
WHERE id = $1;

-- name: UpdateSubmissionStatus :exec
UPDATE submissions
SET status = $2, error = $3, updated_at = now()
WHERE id = $1;
