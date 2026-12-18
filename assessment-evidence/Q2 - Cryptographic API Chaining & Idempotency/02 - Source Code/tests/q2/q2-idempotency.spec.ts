import { createHash } from "node:crypto";
import { expect, test } from "@playwright/test";
import { createIdempotencyKey } from "../../src/q2/helpers/idempotency.js";

const AUTHORIZATION = "Bearer q2-local-test-token";

test("secure Q2 gateway authenticates before idempotency cache", async ({
  request,
}, testInfo) => {
  const postBody = JSON.stringify({
    guestName: "Local Test Guest",
    roomType: "suite",
    nights: 2,
  });
  const post = await request.post("/api/bookings", {
    data: postBody,
    headers: { "content-type": "application/json" },
  });
  expect(post.status()).toBe(201);
  const postJson = (await post.json()) as {
    requestId: string;
    booking: { id: string };
  };
  expect(postJson.booking.id).toBeTruthy();

  const putBody = JSON.stringify({
    guestName: "Local Test Guest",
    roomType: "suite",
    nights: 3,
  });
  const timestamp = new Date().toISOString();
  const key = createIdempotencyKey(putBody, timestamp);
  expect(key).toBe(createHash("sha256").update(putBody).update("\0").update(timestamp).digest("hex"));

  const authenticated = await request.put(`/api/bookings/${postJson.booking.id}`, {
    data: putBody,
    headers: {
      "content-type": "application/json",
      authorization: AUTHORIZATION,
      "idempotency-key": key,
    },
  });
  expect(authenticated.status()).toBe(200);
  const authenticatedJson = (await authenticated.json()) as { requestId: string };

  const replayStart = Date.now();
  const replay = await request.put(`/api/bookings/${postJson.booking.id}`, {
    data: putBody,
    headers: {
      "content-type": "application/json",
      "idempotency-key": key,
    },
  });
  const replayElapsedMs = Date.now() - replayStart;
  expect(replayElapsedMs).toBeLessThanOrEqual(500);
  expect(replay.status()).toBe(401);
  const replayJson = (await replay.json()) as {
    requestId: string;
    error: string;
  };
  expect(replayJson.error).toBe("Authentication required");

  await testInfo.attach("q2-secure-evidence", {
    contentType: "application/json",
    body: Buffer.from(
      JSON.stringify(
        {
          timestamp,
          idempotencyKey: key,
          bookingId: postJson.booking.id,
          postRequestId: postJson.requestId,
          authenticatedRequestId: authenticatedJson.requestId,
          replayRequestId: replayJson.requestId,
          authenticatedStatus: authenticated.status(),
          replayStatus: replay.status(),
          replayElapsedMs,
        },
        null,
        2,
      ),
    ),
  });
});

test("unsafe cache-first mode demonstrates unauthenticated replay vulnerability", async ({
  request,
}, testInfo) => {
  const post = await request.post("/api/bookings", {
    data: JSON.stringify({
      guestName: "Unsafe Demo Guest",
      roomType: "standard",
      nights: 1,
    }),
    headers: { "content-type": "application/json" },
  });
  const postJson = (await post.json()) as {
    requestId: string;
    booking: { id: string };
  };
  const body = JSON.stringify({
    guestName: "Unsafe Demo Guest",
    roomType: "standard",
    nights: 2,
  });
  const timestamp = new Date().toISOString();
  const key = createIdempotencyKey(body, timestamp);
  const headers = {
    "content-type": "application/json",
    authorization: AUTHORIZATION,
    "idempotency-key": key,
  };
  const authenticated = await request.put(`/api/bookings/${postJson.booking.id}`, {
    data: body,
    headers,
  });
  expect(authenticated.status()).toBe(200);
  const authenticatedJson = (await authenticated.json()) as { requestId: string };

  const replay = await request.put(`/api/bookings/${postJson.booking.id}`, {
    data: body,
    headers: {
      "content-type": "application/json",
      "idempotency-key": key,
      "x-q2-mode": "unsafe",
    },
  });
  expect(replay.status()).toBe(200);
  const replayJson = (await replay.json()) as {
    requestId: string;
    booking: { status: string };
  };
  expect(replayJson.booking.status).toBe("updated");

  await testInfo.attach("q2-unsafe-evidence", {
    contentType: "application/json",
    body: Buffer.from(
      JSON.stringify(
        {
          timestamp,
          rawPutBody: body,
          idempotencyKey: key,
          bookingId: postJson.booking.id,
          postRequestId: postJson.requestId,
          authenticatedRequestId: authenticatedJson.requestId,
          replayRequestId: replayJson.requestId,
          authenticatedStatus: authenticated.status(),
          replayStatus: replay.status(),
          replayAuthPresent: false,
          replayMode: "unsafe",
        },
        null,
        2,
      ),
    ),
  });
});
