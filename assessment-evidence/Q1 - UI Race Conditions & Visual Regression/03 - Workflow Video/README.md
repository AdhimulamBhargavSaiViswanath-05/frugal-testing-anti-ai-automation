# Q1 Workflow Video Guide

No video is included. Record a genuine walkthrough using this sequence:

1. Start the Q1 server with Node.js 24.24.0.
2. Open `http://127.0.0.1:3001/`.
3. Show the product loading state and record the busy/skeleton transition.
4. Select a size twice and show the cart selection.
5. Add the product to the cart.
6. Capture the valid quantity before the update.
7. Change the quantity and demonstrate the malformed-response fallback:
   `Unable to update quantity`.
8. Show browser console telemetry and verify that the quantity remains at the valid value.
9. Optionally run `npm run test:q1` and show the pass report.

Do not claim the live manual steps are Playwright timing evidence. Use the generated manifest and
test report for exact measured timing.
