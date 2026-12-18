# Q3 Workflow Video

The Q3 workflow recording is included in this folder:

- `q3_workflow_video_explanation.mp4` — stored with Git LFS.

The recording documents the nested Shadow DOM fixture, dynamic identifiers, the native closed-root
access limitation, the test-only instrumentation hook, semantic pathfinding, and the accessibility
system-prompt constraints.

## Reproduction reference

1. Start the Q3 fixture.
2. Open `http://127.0.0.1:3003/`.
3. Inspect the changing dynamic IDs in browser DevTools.
4. Show ordinary `closedHost.shadowRoot` returning `null`.
5. Inspect the fixture's test-only
   `window.__Q3_TEST_INSTRUMENTATION__.getClosedRoot("nested-closed")` hook.
6. Run the raw semantic pathfinder script.
7. Inspect the result using `role`, `aria-checked`, and `aria-live`.
8. Explain that ordinary external JavaScript cannot pierce a genuine closed root.
9. Run `npm run test:q3` and inspect the Playwright report.

The instrumentation hook is provided by the test fixture; it is not a browser security bypass.
