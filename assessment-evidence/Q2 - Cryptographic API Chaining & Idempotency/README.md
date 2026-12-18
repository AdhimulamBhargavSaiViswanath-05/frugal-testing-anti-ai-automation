# Q2 - Cryptographic API Chaining & Idempotency

## Assessment objective

Demonstrate a deterministic local booking API, generated booking-ID chaining, SHA-256
idempotency keys, authentication-before-cache replay behavior, and an intentionally unsafe
cache-first vulnerability mode.

## Architecture

- `src/q2/mock-server/server.ts` implements POST booking, PUT update, authentication and cache.
- `src/q2/helpers/idempotency.ts` generates the SHA-256 key.
- `tests/q2/q2-idempotency.spec.ts` creates a booking, updates it, and validates secure and unsafe replay.
- `config/playwright.q2.config.ts` starts the mock gateway on port 3002.

## Execution

```powershell
npm run test:q2
npm run typecheck
npm run lint
```

Live server:

```powershell
npx --yes -p node@24.24.0 node node_modules/tsx/dist/cli.mjs src/q2/mock-server/server.ts
```

Open `http://127.0.0.1:3002/`.

## Actual validation

- Secure replay test: passed.
- Unauthenticated replay returned 401.
- Unsafe cache-first test: passed as a vulnerability demonstration and returned 200.
- Replay elapsed timing is asserted at no more than 500 ms.
- Request IDs, timestamps, key, statuses and replay timing are attached to the Playwright report
  by `q2-secure-evidence` and `q2-unsafe-evidence`.

## Evidence included

- `01 - Output/results.json`
- `01 - Output/playwright-report/`
- `01 - Output/test-results/`
- `01 - Output/test-q2.log`
- `01 - Output/typecheck.log`
- `01 - Output/lint.log`
- `02 - Source Code/`
- `04 - GenAI History/`

The test uses fake local authentication only. It does not expose a real token or external service.

## Pending manual evidence

- A genuine workflow video was not created.
- The reports contain actual Playwright execution evidence, but no manual API walkthrough is included.
