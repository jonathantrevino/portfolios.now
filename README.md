<p align="center">
  <a href="https://portfolios.now">
    <img src="./.github/assets/logo.svg" alt="portfolios.now" width="64" height="64">
  </a>
</p>

<h1 align="center">portfolios.now</h1>

<p align="center">
  Portfolio inspiration from designers, developers and creatives, kept up to date automatically.
</p>

<p align="center">
  <a href="https://portfolios.now"><strong>Visit the site</strong></a>
  ·
  <a href="https://portfolios.now/submit-portfolio">Submit your portfolio</a>
  ·
  <a href="https://github.com/jonathantrevino/portfolios.now/issues">Report a problem</a>
</p>

<p align="center">
  <img src="./.github/assets/screenshot.png" alt="The portfolios.now homepage, showing a grid of portfolio previews" width="900">
</p>

---

## What it is

Most portfolio inspiration lists go stale. Links break, people change jobs, and the screenshots show sites that were redesigned years ago.

portfolios.now fixes that. You submit your portfolio once, and it stays current: every listing is rescanned on a schedule, so the screenshot, role and company match what's live today. When a scan needs a second look, a person checks it.

## Features

- Browse personal portfolio websites by role: product design, brand design, development, illustration, motion and photography
- Search by name, role or company, including people's past companies
- Switch every preview between the desktop and mobile version of the site
- Submit a portfolio with just its URL. It's scanned, screenshotted and filled in for you to review
- Optionally verify your domain with a DNS record
- Listings are rescanned automatically, so they don't go out of date

## How it works

```mermaid
flowchart LR
    A[Next.js web app] -->|server action| B[Go API<br>on AWS Lambda]
    B --> C[(Postgres)]
    B -->|submission id| D[[SQS queue]]
    D --> E[Submit worker<br>on ECS Fargate]
    E -->|verify, screenshot, extract| F[The submitted site]
    E --> C
    E --> G[(S3: screenshots)]
```

1. **Submitting:** the web app sends the URL to the API, which checks it, rate-limits by hashed IP, saves the submission and puts its id on a queue.
2. **Scanning:** a worker picks the job up, confirms the site loads and is a public web page, takes desktop and mobile screenshots, and pulls out the person's name, role and company.
3. **Progress:** the submit page polls the API and shows each step as it happens.
4. **Review:** the submitter checks the details before the listing goes live.
5. **Staying current:** the same worker rescans listings on a schedule.

## Tech stack

| Area            | Tools                                                                  |
| --------------- | ---------------------------------------------------------------------- |
| Web             | Next.js (App Router), React, TypeScript, Tailwind CSS, React Hook Form |
| API             | Go, `net/http`, pgx                                                    |
| Database        | PostgreSQL, goose (migrations), sqlc (type-safe queries)               |
| Background jobs | Amazon SQS, Go worker on ECS Fargate, headless Chrome                  |
| Auth            | Amazon Cognito (admin only)                                            |
| Infrastructure  | AWS Lambda, API Gateway, RDS, S3, Terraform                            |
| Monorepo        | pnpm workspaces, Turborepo                                             |

## Repository layout

```
apps/
  web/                  Next.js site
  api/
    cmd/api/            HTTP API (runs locally or on Lambda)
    cmd/submitworker/   Background worker for scanning submissions
    internal/           Shared Go packages
    db/migrations/      Database schema
    db/queries/         SQL for sqlc
packages/
  eslint-config/        Shared ESLint config
  typescript-config/    Shared TypeScript config
```

## Status

portfolios.now is in active development. Submitting, verifying and the scan progress page work today. Screenshots, detail extraction and scheduled rescans are being built now.

## Contributing

The easiest way to help is to [submit your portfolio](https://portfolios.now/submit-portfolio) or [open an issue](https://github.com/jonathantrevino/portfolios.now/issues) if something looks wrong.

This repository is shared so you can see how the site is built. It isn't set up to be run or deployed by others: the infrastructure configuration and environment settings aren't included.

## License

[LICENSE NAME]. See [LICENSE](./LICENSE) for details.

---

<p align="center">
  If you find this useful, a ⭐ on the repo helps other people find it.
</p>
