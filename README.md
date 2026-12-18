# frugal-testing-anti-ai-automation

Foundation for three independent automation assessments:

- Q1: UI race conditions and multi-modal visual regressions
- Q2: cryptographic API chaining and idempotency testing
- Q3: dynamic Shadow DOM pathfinding and semantic prompting

## Important scope note

The test applications created for this repository are controlled local fixtures and mock
servers. They are not the actual production Frugal Testing applications. Local fixtures
demonstrate the required behavior, while testing a real production application requires a
separate target URL, credentials, and environment-specific expectations.

## Technology stack

- Node.js 24.24.0
- npm 11
- TypeScript with strict checking
- Playwright Test and Chromium
- Express local fixtures and mock servers
- Zod request/response validation
- Pino structured logging
- dotenv environment configuration
- tsx TypeScript execution
- ESLint and Prettier

## Repository structure

```text
src/
  q1/                  Q1 local application, mock server, and helpers
  q2/                  Q2 mock server and request helpers
  q3/                  Q3 traversal, instrumentation, and fixtures
tests/
  q1/                  Q1 tests and visual baselines
  q2/                  Q2 secure and unsafe replay tests
  q3/                  Q3 traversal tests
config/
  playwright.*.ts      Separate Q1, Q2, and Q3 Playwright configurations
  env/.env.example     Tracked local configuration template
scripts/               Future server and evidence scripts
prompts/q3/            Semantic system prompt and prompt history
artifacts/runs/        Generated evidence, ignored by Git
```

## Prerequisites

- Node.js 24.24.0
- npm 11 or newer
- Chromium installed for Playwright:

  ```text
  npx playwright install chromium
  ```

Copy `config/env/.env.example` to a local `.env` file only when local configuration is needed.
Never commit real credentials or secrets.

## Commands

```text
npm run test:q1
npm run test:q2
npm run test:q3
npm run typecheck
npm run lint
```

Each test command resolves to its own Playwright configuration:

- `config/playwright.q1.config.ts`
- `config/playwright.q2.config.ts`
- `config/playwright.q3.config.ts`

The assessment test scenarios are intentionally not implemented in this foundation stage.
The test commands therefore do not yet perform the actual Q1, Q2, or Q3 assertions.
