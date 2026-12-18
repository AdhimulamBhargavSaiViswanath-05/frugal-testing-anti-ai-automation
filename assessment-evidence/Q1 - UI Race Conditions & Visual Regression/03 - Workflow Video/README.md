# Q1 Workflow Video

The Q1 workflow recording is included in this folder:

- `q1_workflow_video_explanation.mp4` — stored with Git LFS.

The recording documents the Q1 UI race-condition and visual-regression workflow, including the
local fixture, asynchronous loading behavior, rapid interactions, malformed quantity response,
fallback behavior, and relevant test evidence.

## Reproduction reference

1. Start the Q1 server with Node.js 24.24.0.
2. Open `http://127.0.0.1:3001/`.
3. Inspect the product loading state and busy/skeleton transition.
4. Exercise the size-selector interactions and cart behavior.
5. Demonstrate the malformed-response fallback: `Unable to update quantity`.
6. Review the browser telemetry and the retained valid quantity.
7. Run `npm run test:q1` to inspect the automated test report.

Do not treat manually observed steps as Playwright timing measurements. Use the generated manifest
and test report for exact measured timing.
