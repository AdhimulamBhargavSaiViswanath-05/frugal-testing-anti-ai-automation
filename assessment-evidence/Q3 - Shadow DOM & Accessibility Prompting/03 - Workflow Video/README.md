# Q3 Workflow Video Guide

No video is included. Record a genuine walkthrough:

1. Start the Q3 fixture.
2. Open `http://127.0.0.1:3003/`.
3. Open browser DevTools and show changing dynamic IDs.
4. Show ordinary `closedHost.shadowRoot` returning `null`.
5. Show `window.__Q3_TEST_INSTRUMENTATION__.getClosedRoot("nested-closed")`.
6. Run or paste the raw semantic pathfinder script.
7. Show the result using `role`, `aria-checked`, and `aria-live`.
8. Explain that ordinary external JavaScript cannot pierce a genuine closed root.
9. Run `npm run test:q3` and show the pass report.
