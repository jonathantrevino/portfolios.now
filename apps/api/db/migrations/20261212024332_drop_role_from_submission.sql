-- +goose Up
ALTER TABLE submissions DROP column role;

-- +goose Down
ALTER TABLE submissions ADD column role text;
