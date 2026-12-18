import { createHash } from "node:crypto";

export function createIdempotencyKey(rawPayload: string, timestamp: string): string {
  return createHash("sha256").update(rawPayload).update("\0").update(timestamp).digest("hex");
}
