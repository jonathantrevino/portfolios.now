-- +goose Up
CREATE TABLE categories (
	slug text PRIMARY KEY CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
	label text NOT NULL,
	sort_order int NOT NULL
);

INSERT INTO categories (slug, label, sort_order)
VALUES 
	('developers', 'Developers', 0),
	('designers', 'Designers', 1),
	('motion-designers', 'Motion Designers', 2),
	('illustrators', 'Illustrators', 3),
	('photographers', 'Photographers', 4);

-- +goose Down
SELECT 'down SQL query';
