# Q2 Workflow Video Guide

No video is included. Record a genuine walkthrough:

1. Start the Q2 mock gateway.
2. Open `http://127.0.0.1:3002/`.
3. Open browser DevTools or use a REST client.
4. POST a deterministic booking payload and copy the generated booking ID.
5. Generate the SHA-256 key from raw PUT payload and local timestamp.
6. Send the authenticated PUT and show the 200 response.
7. Replay the exact body and key within 500 ms without authorization.
8. Show the secure 401 response.
9. Optionally enable `x-q2-mode: unsafe` and show the 200 cache-first vulnerability.
10. Run `npm run test:q2` and show the actual report.

Do not expose or record real credentials. The fixture token is intentionally local and fake.
