# Q2 Workflow Video

The Q2 workflow recording is included in this folder:

- `q2_workflow_video_explanation.mp4` — stored with Git LFS.

The recording documents the local booking API workflow, booking-ID chaining, SHA-256 idempotency
key generation, authenticated update, secure unauthenticated replay rejection, and the
cache-first vulnerability demonstration.

## Reproduction reference

1. Start the Q2 mock gateway.
2. Open `http://127.0.0.1:3002/`.
3. Use browser DevTools or a REST client to inspect the requests.
4. POST the booking payload and capture the generated booking ID.
5. Generate the SHA-256 idempotency key.
6. Send the authenticated PUT and inspect the 200 response.
7. Replay the same body and key without authorization; inspect the secure 401 response.
8. Optionally enable `x-q2-mode: unsafe` to demonstrate the cache-first 200 response.
9. Run `npm run test:q2` and inspect the Playwright report.

Do not expose real credentials. The fixture token is intentionally local and fake.
