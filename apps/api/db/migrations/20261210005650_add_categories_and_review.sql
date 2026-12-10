-- +goose Up
CREATE TABLE categories (
	slug text PRIMARY KEY CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
	label text NOT NULL,
	sort_order int NOT NULL
);

INSERT INTO categories (slug, label, sort_order)
VALUES 
	('development', 'Development', 0)

-- +goose Down
SELECT 'down SQL query';
