export interface DomPollOptions {
  timeoutMs: number;
}

export interface ObservedDomState {
  timestamp: number;
  ariaBusy: string | null;
  skeletonVisible: boolean;
  productCount: number;
}

export interface DomPollResult {
  states: ObservedDomState[];
  skeletonRemovedAt: number;
  finalState: ObservedDomState;
  firstSizeSelectorBox: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
}

export async function pollDomState(options: DomPollOptions): Promise<DomPollResult> {
  const list = document.querySelector("#product-list");
  const skeleton = document.querySelector("#product-skeleton");

  if (!(list instanceof HTMLElement) || !(skeleton instanceof HTMLElement)) {
    throw new Error("Q1 loading-state elements are unavailable");
  }

  return new Promise<DomPollResult>((resolve, reject) => {
    const states: ObservedDomState[] = [];
    let observedBusyState = false;
    let observedSkeleton = false;
    let observedFinalState = false;
    let completed = false;

    const capture = (): void => {
      const currentState: ObservedDomState = {
        timestamp: performance.now(),
        ariaBusy: list.getAttribute("aria-busy"),
        skeletonVisible: !skeleton.hidden,
        productCount: list.querySelectorAll("[data-product-id]").length,
      };

      const lastState = states.at(-1);
      if (
        lastState?.timestamp !== currentState.timestamp &&
        (lastState?.ariaBusy !== currentState.ariaBusy ||
          lastState?.skeletonVisible !== currentState.skeletonVisible ||
          lastState?.productCount !== currentState.productCount)
      ) {
        states.push(currentState);
      } else if (states.length === 0) {
        states.push(currentState);
      }

      if (currentState.ariaBusy === "true" && currentState.skeletonVisible) {
        observedBusyState = true;
        observedSkeleton = true;
      }

      if (
        observedBusyState &&
        observedSkeleton &&
        currentState.ariaBusy === "false" &&
        !currentState.skeletonVisible &&
        currentState.productCount > 0
      ) {
        const firstRadio = document.querySelector(
          '[data-testid="size-selector"] [role="radio"]',
        );
        if (!(firstRadio instanceof HTMLElement)) {
          reject(new Error("First size selector radio is unavailable"));
          return;
        }
        const rect = firstRadio.getBoundingClientRect();
        observedFinalState = true;
        completed = true;
        observer.disconnect();
        window.clearTimeout(timeoutId);
        resolve({
          states,
          skeletonRemovedAt: currentState.timestamp,
          finalState: currentState,
          firstSizeSelectorBox: {
            x: rect.x,
            y: rect.y,
            width: rect.width,
            height: rect.height,
          },
        });
      }
    };

    const observer = new MutationObserver(capture);
    observer.observe(list, {
      attributes: true,
      attributeFilter: ["aria-busy"],
      childList: true,
      subtree: true,
    });

    const timeoutId = window.setTimeout(() => {
      if (!completed) {
        observer.disconnect();
        reject(
          new Error(
            `Q1 loading-state transition timed out after ${options.timeoutMs}ms; ` +
              `busy=${observedBusyState}, skeleton=${observedSkeleton}, final=${observedFinalState}`,
          ),
        );
      }
    }, options.timeoutMs);

    const frameLoop = (): void => {
      capture();
      if (!completed) {
        window.requestAnimationFrame(frameLoop);
      }
    };

    capture();
    window.requestAnimationFrame(frameLoop);
  });
}
