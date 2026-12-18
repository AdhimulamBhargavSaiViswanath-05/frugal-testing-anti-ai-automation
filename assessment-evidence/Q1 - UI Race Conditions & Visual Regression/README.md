# Q1 - UI Race Conditions & Visual Regression

## Assessment objective

Demonstrate controlled product-list latency, asynchronous loading transitions, rapid size-selector
interactions, bounded retry behavior, a malformed quantity response, and visual evidence without
claiming that the local fixture is a production Frugal Testing application.

## Architecture

- `src/q1/mock-server/server.ts` provides the local product and cart APIs.
- `src/q1/app/` implements the product, cart, loading, and fallback UI.
- `src/q1/helpers/dom-polling.ts` observes the busy and skeleton transition.
- `src/q1/helpers/click-interaction.ts` handles each click independently with persistent event history.
- `src/q1/helpers/circuit-breaker.ts` limits retries and recognizes transient pre-dispatch failures.
- `tests/q1/q1-ui.spec.ts` performs the routed browser assessment.
- `tests/q1/click-interaction.spec.ts` provides controlled fault-injection coverage.
- `config/playwright.q1.config.ts` starts the local server and configures Chromium evidence.

## Execution

Run under Node.js 24.24.0:

```powershell
npm run test:q1
npm run typecheck
npm run lint
```

These commands run from the repository root. To reproduce using the included source copy, change
to `02 - Source Code`, run `npm ci`, then run `npm run test:q1`.

Live application:

```powershell
npx --yes -p node@24.24.0 node node_modules/tsx/dist/cli.mjs src/q1/mock-server/server.ts
```

Open `http://127.0.0.1:3001/`.

## Actual validation

The final Node 24.24.0 validation run used run ID
`2026-12-18T22-51-47-163Z`:

- Q1 test suite: 3 tests passed.
- Typecheck: passed.
- Lint: passed.
- Random product delay: 4940 ms.
- Skeleton disappeared at 5005.70 ms.
- First click delta: 29.20 ms.
- Second click delta: 42.60 ms.
- Click interval: 13.40 ms.
- The exact malformed quantity payload was
  `{"quantity":2.5,"lineTotal":"invalid","status":"ok"}`.
- `Unable to update quantity` was observed, the quantity remained valid, and no page error occurred.

The implementation guarantees exactly two retained browser click events for the successful
execution window. Uncertain dispatch is diagnosed as a failure rather than retried blindly.

## Evidence included

- `01 - Output/manifest.json`
- `01 - Output/cart-before-corruption.png`
- `01 - Output/cart-after-corruption.png`
- `01 - Output/results.json`
- `01 - Output/playwright-report/`
- `01 - Output/test-results/`
- `01 - Output/test-q1.log`
- `01 - Output/typecheck.log`
- `01 - Output/lint.log`
- `02 - Source Code/` contains the Q1 source, test, baseline, matching `config/` path, and shared
  package/configuration files. Its structure mirrors the repository, and `npm run test:q1` resolves
  to the copied Q1 config.
- `03 - Workflow Video/q1_workflow_video_explanation.mp4` is included using Git LFS.
- `03 - Workflow Video/README.md` describes the recording and evidence.
- `04 - GenAI History/q1-prompt-history.txt` contains the chronological Q1 transcript excerpts.
- The unchanged master DOCX is at `../original-frugaltesting-prompt-history.docx`; the complete
  extracted transcript is at `../original-prompt-history-extracted.txt`.

The workflow recording is a separate manual walkthrough; exact measured timing is supported by
the saved manifest and Playwright test report.

## Visual baseline note

The approved visual baseline is source evidence, not a regenerated run artifact.
