#!/usr/bin/env bash
# Copies Terraform outputs into the apps' local .env files.
# Run from the repo root after `terraform apply`.
set -euo pipefail

INFRA_DIR="infra"
WEB_ENV="apps/web/.env.local"
API_ENV="apps/api/.env"

# Read one output from Terraform (works for sensitive values too)
tf() { terraform -chdir="$INFRA_DIR" output -raw "$1"; }

# Set KEY=VALUE in a file: replace the line if KEY exists, add it if not.
# Other lines in the file are left alone.
set_env() {
  local file="$1" key="$2" value="$3"
  touch "$file"
  KEY="$key" VALUE="$value" awk '
    BEGIN { found = 0 }
    index($0, ENVIRON["KEY"] "=") == 1 { print ENVIRON["KEY"] "=" ENVIRON["VALUE"]; found = 1; next }
    { print }
    END { if (!found) print ENVIRON["KEY"] "=" ENVIRON["VALUE"] }
  ' "$file" > "$file.tmp" && mv "$file.tmp" "$file"
}

ISSUER="$(tf issuer)"
CLIENT_ID="$(tf client_id)"
CLIENT_SECRET="$(tf client_secret)"
LOGIN_DOMAIN="$(tf login_domain)"

set_env "$WEB_ENV" AUTH_COGNITO_ISSUER "$ISSUER"
set_env "$WEB_ENV" AUTH_COGNITO_ID "$CLIENT_ID"
set_env "$WEB_ENV" AUTH_COGNITO_SECRET "$CLIENT_SECRET"
set_env "$WEB_ENV" COGNITO_LOGIN_DOMAIN "$LOGIN_DOMAIN"

set_env "$API_ENV" COGNITO_ISSUER "$ISSUER"
set_env "$API_ENV" COGNITO_CLIENT_ID "$CLIENT_ID"

echo "Updated $WEB_ENV and $API_ENV from Terraform outputs."
