# Q3 - Shadow DOM & Accessibility Prompting

## Assessment objective

Demonstrate nested open Shadow DOM traversal, an honest closed Shadow DOM limitation, controlled
test-only closed-root instrumentation, semantic target lookup, and a safe accessibility system prompt.

## Architecture

- `src/q3/fixture-server/server.ts` serves the fixture.
- `src/q3/fixtures/` creates nested open roots and one genuine closed root.
- `src/q3/helpers/shadow-pathfinder.ts` contains the raw vanilla JavaScript traversal string.
- `src/q3/prompts/accessibility-system-prompt.md` is the advanced semantic prompt.
- `tests/q3/q3-shadow-dom.spec.ts` validates the limitation and traversal.
- `config/playwright.q3.config.ts` starts the fixture on port 3003.

## Execution

```powershell
npm run test:q3
npm run typecheck
npm run lint
```

Live fixture:

```powershell
npx --yes -p node@24.24.0 node node_modules/tsx/dist/cli.mjs src/q3/fixture-server/server.ts
```

Open `http://127.0.0.1:3003/`.

## Actual validation

- Closed-root external access test: passed.
- Semantic pathfinder test: passed.
- System prompt restrictions test: passed.
- The closed root is not reachable through ordinary `element.shadowRoot`.
- The test hook is an application-provided test instrumentation mechanism, not a browser bypass.

## Evidence included

- `01 - Output/results.json`
- `01 - Output/playwright-report/`
- `01 - Output/test-results/`
- `01 - Output/test-q3.log`
- `01 - Output/typecheck.log`
- `01 - Output/lint.log`
- `02 - Source Code/`
- `04 - GenAI History/`

## Pending manual evidence

- A genuine workflow video was not created.
- The live fixture can be demonstrated manually, but no recording is claimed here.
