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

Run under Node.js 24.24.0 from the repository root:

```powershell
npm run test:q2
npm run typecheck
npm run lint
```

To reproduce using the included source copy, change to `02 - Source Code`, run `npm ci`, then run
`npm run test:q2`.

Live server:

```powershell
npx --yes -p node@24.24.0 node node_modules/tsx/dist/cli.mjs src/q2/mock-server/server.ts
```

Open `http://127.0.0.1:3002/`.

## Actual validation

- The saved JSON report started at `2026-12-18T17:22:21.930Z` and records 2 expected, 0
  unexpected tests.
- Secure replay test: passed.
- Authenticated update returned 200; unauthenticated replay returned 401 in 5 ms.
- Unsafe cache-first test: passed as a vulnerability demonstration and returned 200.
- The test asserts the replay occurs within 500 ms.
- The unsafe replay evidence records `replayAuthPresent: false` and `replayStatus: 200`.
- Request IDs, timestamps, key, statuses and replay timing are attached to the Playwright report
  by `q2-secure-evidence` and `q2-unsafe-evidence`.
- The passing run produced no screenshots or traces; this configuration retains those only on
  failure. The request/replay evidence is in the JSON attachments and HTML report.

## Evidence included

- `01 - Output/results.json`
- `01 - Output/playwright-report/`
- `01 - Output/test-results/`
- `01 - Output/test-q2.log`
- `01 - Output/typecheck.log`
- `01 - Output/lint.log`
- `02 - Source Code/` contains the Q2 source, test, matching `config/` path, and shared
  package/configuration files. Its structure mirrors the repository, and `npm run test:q2` resolves
  to the copied Q2 config.
- `03 - Workflow Video/q2_workflow_video_explanation.mp4` is included using Git LFS.
- `03 - Workflow Video/README.md` describes the recording and reproduction steps.
- `04 - GenAI History/q2-prompt-history.txt` contains the chronological Q2-specific excerpts.
- The complete combined Q2/Q3 implementation conversation is preserved once in
  `../q2-q3-joint-prompt-history.txt`.
- The unchanged master DOCX is at `../original-frugaltesting-prompt-history.docx`; the complete
  extracted transcript is at `../original-prompt-history-extracted.txt`.

The test uses fake local authentication only. It does not expose a real token or external service.
The workflow video is a separate manual walkthrough; the JSON and HTML reports contain the
automated execution evidence.
