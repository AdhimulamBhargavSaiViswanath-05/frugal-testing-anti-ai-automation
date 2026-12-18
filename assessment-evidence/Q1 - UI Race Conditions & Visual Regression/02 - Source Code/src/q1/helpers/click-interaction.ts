import {
  isKnownPreDispatchTransientError,
  isTransientPlaywrightActionError,
  runWithCircuitBreaker,
} from "./circuit-breaker.js";

export interface ClickTarget {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface ClickInteractionOptions {
  interactionName: string;
  target: ClickTarget;
  attemptLimit: number;
  getRetryTarget: () => Promise<ClickTarget>;
  clickAction: (attempt: number, x: number, y: number) => Promise<void>;
  getEventCount: () => Promise<number>;
}

export class DispatchStatusUncertainError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "DispatchStatusUncertainError";
  }
}

export async function runClickInteraction(
  options: ClickInteractionOptions,
): Promise<void> {
  await runWithCircuitBreaker({
    attemptLimit: options.attemptLimit,
    isTransientError: (error) =>
      isTransientPlaywrightActionError(error) &&
      isKnownPreDispatchTransientError(error),
    action: async (attempt) => {
      const eventCountBefore = await options.getEventCount();
      let clickTarget = options.target;

      try {
        if (attempt > 1) {
          clickTarget = await options.getRetryTarget();
        }

        await options.clickAction(
          attempt,
          clickTarget.x + clickTarget.width / 2,
          clickTarget.y + clickTarget.height / 2,
        );
      } catch (error: unknown) {
        const eventCountAfter = await options.getEventCount();
        if (eventCountAfter !== eventCountBefore) {
          throw new DispatchStatusUncertainError(
            `${options.interactionName} dispatch status is uncertain: ` +
              `event count changed from ${eventCountBefore} to ${eventCountAfter}`,
          );
        }

        if (!isKnownPreDispatchTransientError(error)) {
          throw error;
        }
        throw error;
      }

      const eventCountAfter = await options.getEventCount();
      if (eventCountAfter !== eventCountBefore + 1) {
        throw new DispatchStatusUncertainError(
          `${options.interactionName} dispatch status is uncertain: ` +
            `expected one event, observed ${eventCountAfter - eventCountBefore}`,
        );
      }
    },
  });
}
