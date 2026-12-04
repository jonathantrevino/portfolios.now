-- +goose Up
CREATE TABLE submissions(
	id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	url text NOT NULL,
	status text NOT NULL DEFAULT 'queued'
			CHECK (status IN ('queued', 'scanning', 'capturing', 'extracting', 'ready_for_review', 'failed')),

	error text,
	name text,
	role text,
	company text,
	created_at timestamptz NOT NULL DEFAULT now(),
	updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX submissions_url_idx ON submissions(url);

-- +goose Down
DROP TABLE submissions;
