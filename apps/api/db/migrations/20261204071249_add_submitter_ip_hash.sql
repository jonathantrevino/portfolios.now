-- +goose Up
ALTER TABLE submissions ADD COLUMN submitter_ip_hash text;
CREATE INDEX submissions_ip_recent_idx ON submissions (submitter_ip_hash, created_at);

-- +goose Down
DROP INDEX submissions_ip_recent_idx;
ALTER TABLE submissions DROP COLUMN submitter_ip_hash;
