import { createHash } from "node:crypto";
import { expect, test } from "@playwright/test";
import { createIdempotencyKey } from "../../src/q2/helpers/idempotency.js";

const AUTHORIZATION = "Bearer q2-local-test-token";

test("secure Q2 gateway authenticates before idempotency cache", async ({ request }) => {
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
  expect((await replay.json()).error).toBe("Authentication required");
});

test("unsafe cache-first mode demonstrates unauthenticated replay vulnerability", async ({
  request,
}) => {
  const post = await request.post("/api/bookings", {
    data: JSON.stringify({
      guestName: "Unsafe Demo Guest",
      roomType: "standard",
      nights: 1,
    }),
    headers: { "content-type": "application/json" },
  });
  const postJson = (await post.json()) as { booking: { id: string } };
  const body = JSON.stringify({
    guestName: "Unsafe Demo Guest",
    roomType: "standard",
    nights: 2,
  });
  const key = createIdempotencyKey(body, new Date().toISOString());
  const headers = {
    "content-type": "application/json",
    authorization: AUTHORIZATION,
    "idempotency-key": key,
  };
  expect((await request.put(`/api/bookings/${postJson.booking.id}`, { data: body, headers })).status())
    .toBe(200);

  const replay = await request.put(`/api/bookings/${postJson.booking.id}`, {
    data: body,
    headers: {
      "content-type": "application/json",
      "idempotency-key": key,
      "x-q2-mode": "unsafe",
    },
  });
  expect(replay.status()).toBe(200);
  expect((await replay.json()).booking.status).toBe("updated");
});
