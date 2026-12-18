# Q2 – Cryptographic API Chaining and Idempotency

This is a deterministic local Express mock gateway, not a real production booking service.

## Commands

```text
npm run test:q2
```

The Playwright configuration starts the server automatically on `127.0.0.1:3002`.

## Flow

1. POST `/api/bookings` creates a local booking and returns its generated ID.
2. PUT `/api/bookings/:id` updates that booking.
3. The test builds a SHA-256 key from the exact raw PUT body, a NUL separator, and a local ISO
   timestamp.
4. The authenticated PUT populates the idempotency cache.
5. The exact body and key are replayed within 500 ms without authorization.
6. The secure gateway checks authentication before cache lookup and returns 401.

The deliberately unsafe `x-q2-mode: unsafe` path demonstrates cache-first behavior and expects
HTTP 200 without authentication. That result is a security vulnerability, not a passing secure
behavior.

No real credentials are used. The local test token is a fake fixture value and is never written
to evidence.
