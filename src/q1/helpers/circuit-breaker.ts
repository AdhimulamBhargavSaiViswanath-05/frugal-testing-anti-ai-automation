export interface CircuitBreakerOptions {
  attemptLimit: number;
  action: (attempt: number) => Promise<void>;
  isTransientError: (error: unknown) => boolean;
}

export async function runWithCircuitBreaker(
  options: CircuitBreakerOptions,
): Promise<void> {
  if (!Number.isInteger(options.attemptLimit) || options.attemptLimit < 1) {
    throw new Error("Circuit-breaker attempt limit must be a positive integer");
  }

  let finalError: unknown;
  for (let attempt = 1; attempt <= options.attemptLimit; attempt += 1) {
    try {
      await options.action(attempt);
      return;
    } catch (error: unknown) {
      finalError = error;
      if (!options.isTransientError(error) || attempt === options.attemptLimit) {
        throw error;
      }
    }
  }

  throw finalError;
}

export function isTransientPlaywrightActionError(error: unknown): boolean {
  if (!(error instanceof Error)) {
    return false;
  }

  const message = error.message.toLowerCase();
  return (
    message.includes("element is not attached") ||
    message.includes("element is detached") ||
    message.includes("element is not stable") ||
    message.includes("intercepts pointer events") ||
    message.includes("timeout") ||
    message.includes("size selector unavailable")
  );
}

export function isKnownPreDispatchTransientError(error: unknown): boolean {
  if (!(error instanceof Error)) {
    return false;
  }

  const message = error.message.toLowerCase();
  return (
    message.includes("element is not attached") ||
    message.includes("element is detached") ||
    message.includes("element is not stable") ||
    message.includes("intercepts pointer events") ||
    message.includes("size selector unavailable")
  );
}
