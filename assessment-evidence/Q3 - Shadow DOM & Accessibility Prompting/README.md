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

Run under Node.js 24.24.0 from the repository root:

```powershell
npm run test:q3
npm run typecheck
npm run lint
```

To reproduce using the included source copy, change to `02 - Source Code`, run `npm ci`, then run
`npm run test:q3`.

Live fixture:

```powershell
npx --yes -p node@24.24.0 node node_modules/tsx/dist/cli.mjs src/q3/fixture-server/server.ts
```

Open `http://127.0.0.1:3003/`.

## Actual validation

- The saved JSON report started at `2026-12-18T17:23:05.352Z` and records 3 expected, 0
  unexpected tests.
- Closed-root external access test: passed.
- Semantic pathfinder test: passed.
- System prompt restrictions test: passed.
- The closed root is not reachable through ordinary `element.shadowRoot`.
- The test hook is an application-provided test instrumentation mechanism, not a browser bypass.
- The passing run produced no screenshots or traces; the configuration retains those only on
  failure. The JSON result and HTML report are the included execution outputs.

## Evidence included

- `01 - Output/results.json`
- `01 - Output/playwright-report/`
- `01 - Output/test-results/`
- `01 - Output/test-q3.log`
- `01 - Output/typecheck.log`
- `01 - Output/lint.log`
- `02 - Source Code/` contains the Q3 source, test, matching `config/` path, and shared
  package/configuration files. Its structure mirrors the repository, and `npm run test:q3` resolves
  to the copied Q3 config.
- `03 - Workflow Video/q3_workflow_video_explanation.mp4` is included using Git LFS.
- `03 - Workflow Video/README.md` describes the recording and reproduction steps.
- `04 - GenAI History/q3-prompt-history.txt` contains the chronological Q3-specific excerpts.
- The complete combined Q2/Q3 implementation conversation is preserved once in
  `../q2-q3-joint-prompt-history.txt`.
- The unchanged master DOCX is at `../original-frugaltesting-prompt-history.docx`; the complete
  extracted transcript is at `../original-prompt-history-extracted.txt`.

The passing test output is the automated execution evidence. The workflow video is a separate
manual walkthrough of the fixture and semantic pathfinder.
