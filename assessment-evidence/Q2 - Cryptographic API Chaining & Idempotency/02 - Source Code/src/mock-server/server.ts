import { randomUUID } from "node:crypto";
import express from "express";
import pino from "pino";
import { z } from "zod";

const logger = pino({ level: "info" });
const app = express();
app.use(express.text({ type: "application/json" }));

const AUTH_TOKEN = "q2-local-test-token";
const bookingSchema = z.object({
  guestName: z.string().min(1),
  roomType: z.enum(["standard", "suite"]),
  nights: z.number().int().positive(),
});

interface Booking {
  id: string;
  guestName: string;
  roomType: "standard" | "suite";
  nights: number;
  status: "created" | "updated";
}

interface CacheEntry {
  body: string;
  status: number;
  response: unknown;
}

const bookings = new Map<string, Booking>();
const cache = new Map<string, CacheEntry>();

function authenticated(request: express.Request): boolean {
  return request.header("authorization") === `Bearer ${AUTH_TOKEN}`;
}

function parseRawBody(request: express.Request): {
  raw: string;
  value: unknown;
} {
  const raw = typeof request.body === "string" ? request.body : JSON.stringify(request.body);
  return { raw, value: JSON.parse(raw) };
}

app.post("/api/bookings", (request, response) => {
  const requestId = randomUUID();
  try {
    const parsed = bookingSchema.parse(JSON.parse(request.body as string));
    const booking: Booking = {
      id: randomUUID(),
      ...parsed,
      status: "created",
    };
    bookings.set(booking.id, booking);
    logger.info({ requestId, bookingId: booking.id, endpoint: "POST /api/bookings" });
    response.status(201).json({ requestId, booking });
  } catch {
    logger.warn({ requestId, endpoint: "POST /api/bookings", reason: "invalid_payload" });
    response.status(400).json({ requestId, error: "Invalid booking payload" });
  }
});

app.put("/api/bookings/:id", (request, response) => {
  const requestId = randomUUID();
  const unsafe = request.header("x-q2-mode") === "unsafe";
  const key = request.header("idempotency-key");
  let raw: string;
  let parsed: unknown;

  try {
    const body = parseRawBody(request);
    raw = body.raw;
    parsed = body.value;
  } catch {
    response.status(400).json({ requestId, error: "Invalid JSON" });
    return;
  }

  const cached = key ? cache.get(key) : undefined;
  if (unsafe && cached && cached.body === raw) {
    logger.warn({
      requestId,
      endpoint: "PUT /api/bookings/:id",
      mode: "unsafe",
      authPresent: authenticated(request),
      cacheHit: true,
    });
    response.status(cached.status).json(cached.response);
    return;
  }

  if (!authenticated(request)) {
    logger.warn({
      requestId,
      endpoint: "PUT /api/bookings/:id",
      authPresent: false,
      cacheHit: Boolean(cached),
    });
    response.status(401).json({ requestId, error: "Authentication required" });
    return;
  }

  if (cached && cached.body === raw) {
    logger.info({
      requestId,
      endpoint: "PUT /api/bookings/:id",
      authPresent: true,
      cacheHit: true,
    });
    response.status(cached.status).json(cached.response);
    return;
  }

  const result = bookingSchema.safeParse(parsed);
  const booking = bookings.get(request.params.id);
  if (!result.success || !booking) {
    logger.warn({
      requestId,
      endpoint: "PUT /api/bookings/:id",
      reason: result.success ? "unknown_booking" : "invalid_payload",
    });
    response.status(400).json({ requestId, error: "Invalid booking update" });
    return;
  }

  const updated: Booking = {
    ...booking,
    ...result.data,
    status: "updated",
  };
  bookings.set(updated.id, updated);
  const responseBody = { requestId, booking: updated };
  if (key) {
    cache.set(key, { body: raw, status: 200, response: responseBody });
  }
  logger.info({
    requestId,
    bookingId: updated.id,
    endpoint: "PUT /api/bookings/:id",
    authPresent: true,
    cacheHit: false,
  });
  response.status(200).json(responseBody);
});

app.get("/", (_request, response) => {
  response.status(200).json({ fixture: "q2", status: "ready" });
});

const portValue = process.env.Q2_PORT ?? "3002";
const port = Number(portValue);
if (!Number.isInteger(port) || port < 1 || port > 65_535) {
  throw new Error(`Invalid Q2_PORT value: ${portValue}`);
}

app.listen(port, "127.0.0.1", () => {
  logger.info({ port, fixture: "q2" }, "Q2 fixture server started");
});
