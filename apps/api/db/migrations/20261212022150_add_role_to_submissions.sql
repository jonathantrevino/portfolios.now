-- +goose Up
ALTER TABLE submissions
ADD COLUMN role_slug text REFERENCES roles(slug);

-- +goose Down
ALTER TABLE submissions DROP COLUMN role_slug;
