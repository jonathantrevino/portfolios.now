-- name: CreateSubmission :one
INSERT INTO submissions (url, submitter_ip_hash)
VALUES ($1, $2)
RETURNING id, url, status, created_at;

-- name: GetSubmission :one
SELECT id, url, status, error, name, role_slug, company, created_at, updated_at
FROM submissions
WHERE id = $1;

-- name: ReviewSubmission :one
SELECT id, url, status, error, name, role_slug, company, desktop_screenshot_key, mobile_screenshot_key
FROM submissions
WHERE id = $1;

-- name: GetRoles :many
SELECT slug, label, category, sort_order
FROM roles;

-- name: CountRecentSubmissionsByIP :one
SELECT count(*) FROM submissions
WHERE submitter_ip_hash = $1
  AND created_at > now() - interval '1 hour';

-- name: UpdateSubmissionStatus :exec
UPDATE submissions
SET status = $2, error = $3, updated_at = now()
WHERE id = $1;

-- name: SetSubmissionScreenshots :exec
UPDATE submissions
SET desktop_screenshot_key = $2,
    mobile_screenshot_key = $3,
    updated_at = now()
WHERE id = $1;
