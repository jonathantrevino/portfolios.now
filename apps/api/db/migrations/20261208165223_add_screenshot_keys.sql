-- +goose Up
ALTER TABLE submissions
  ADD COLUMN desktop_screenshot_key text,
  ADD COLUMN mobile_screenshot_key text;

-- +goose Down
ALTER TABLE submissions
  DROP COLUMN desktop_screenshot_key,
  DROP COLUMN mobile_screenshot_key;
