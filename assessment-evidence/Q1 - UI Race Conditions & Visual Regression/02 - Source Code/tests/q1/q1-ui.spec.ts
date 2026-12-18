import path from "node:path";
import { mkdir, writeFile } from "node:fs/promises";
import { test, expect, type Page } from "@playwright/test";
import {
  runClickInteraction,
  type ClickTarget,
} from "../../src/q1/helpers/click-interaction.js";
import {
  pollDomState,
  type DomPollResult,
} from "../../src/q1/helpers/dom-polling.js";

declare global {
  interface Window {
    __q1ClickTimes?: number[];
    __q1Telemetry?: Array<{
      type: string;
      timestamp: number;
      reason?: string;
      quantity?: number;
      size?: string;
      productId?: string;
    }>;
  }
}

interface Evidence {
  status: "running" | "passed" | "failed";
  runId: string;
  environment: {
    node: string;
    platform: string;
    architecture: string;
    browser: string;
  };
  productInterception: {
    routeStartTimestamp: number | null;
    selectedDelayMs: number | null;
    routeFulfillmentTimestamp: number | null;
    browserResourceTiming: {
      startTime: number;
      responseEnd: number;
      duration: number;
    } | null;
  };
  domTransition: DomPollResult | null;
  raceTiming: {
    skeletonRemovedAt: number | null;
    firstClickAt: number | null;
    secondClickAt: number | null;
    firstDeltaMs: number | null;
    secondDeltaMs: number | null;
    clickIntervalMs: number | null;
  };
  quantityInterception: {
    request: {
      method: string;
      url: string;
      postData: string | null;
    } | null;
    originalStatus: number | null;
    originalBody: string | null;
    injectedBody: string | null;
    routeStartTimestamp: number | null;
    routeFulfillmentTimestamp: number | null;
    browserResourceTiming: {
      startTime: number;
      responseEnd: number;
      duration: number;
    } | null;
  };
  consoleMessages: Array<{
    type: string;
    text: string;
  }>;
  pageErrors: string[];
  telemetry: Array<{
    type: string;
    timestamp: number;
    reason?: string;
    quantity?: number;
    size?: string;
    productId?: string;
  }>;
  screenshots: {
    beforeCorruption: string | null;
    afterCorruption: string | null;
    baseline: string | null;
  };
  assertions: Array<{
    name: string;
    passed: boolean;
  }>;
  error: string | null;
}

function createEvidence(runId: string, browser: string): Evidence {
  return {
    status: "running",
    runId,
    environment: {
      node: process.version,
      platform: process.platform,
      architecture: process.arch,
      browser,
    },
    productInterception: {
      routeStartTimestamp: null,
      selectedDelayMs: null,
      routeFulfillmentTimestamp: null,
      browserResourceTiming: null,
    },
    domTransition: null,
    raceTiming: {
      skeletonRemovedAt: null,
      firstClickAt: null,
      secondClickAt: null,
      firstDeltaMs: null,
      secondDeltaMs: null,
      clickIntervalMs: null,
    },
    quantityInterception: {
      request: null,
      originalStatus: null,
      originalBody: null,
      injectedBody: null,
      routeStartTimestamp: null,
      routeFulfillmentTimestamp: null,
      browserResourceTiming: null,
    },
    consoleMessages: [],
    pageErrors: [],
    telemetry: [],
    screenshots: {
      beforeCorruption: null,
      afterCorruption: null,
      baseline: null,
    },
    assertions: [],
    error: null,
  };
}

async function getResourceTiming(
  page: Page,
  pathFragment: string,
): Promise<{ startTime: number; responseEnd: number; duration: number } | null> {
  return page.evaluate((fragment) => {
    const entry = performance
      .getEntriesByType("resource")
      .find((candidate) => candidate.name.includes(fragment));
    if (!(entry instanceof PerformanceResourceTiming)) {
      return null;
    }
    return {
      startTime: entry.startTime,
      responseEnd: entry.responseEnd,
      duration: entry.duration,
    };
  }, pathFragment);
}

async function clickSizeSelectorInteraction(
  page: Page,
  target: ClickTarget,
  interactionName: string,
): Promise<void> {
  await runClickInteraction({
    interactionName,
    target,
    attemptLimit: 3,
    getRetryTarget: async () => {
      const selector = page
        .locator('[data-testid="size-selector"]')
        .first()
        .locator('[role="radio"]')
        .first();
      const box = await selector.boundingBox({ timeout: 1_000 });
      if (!box) {
        throw new Error("Size selector unavailable");
      }
      return box;
    },
    clickAction: async (_attempt, x, y) => {
      await page.mouse.click(x, y);
    },
    getEventCount: async () => {
      return page.evaluate(() => window.__q1ClickTimes?.length ?? 0);
    },
  });
}

async function writeEvidence(evidenceDirectory: string, evidence: Evidence): Promise<string> {
  await mkdir(evidenceDirectory, { recursive: true });
  const evidencePath = path.join(evidenceDirectory, "manifest.json");
  await writeFile(evidencePath, JSON.stringify(evidence, null, 2), "utf8");
  return evidencePath;
}

test("Q1 demonstrates loading, race, corruption fallback, and visual evidence", async ({
  page,
  browser,
}, testInfo) => {
  const runId =
    process.env.Q1_RUN_ID ??
    new Date().toISOString().replaceAll(":", "-").replaceAll(".", "-");
  const evidenceDirectory = path.resolve("artifacts", "runs", runId, "q1");
  const evidence = createEvidence(runId, browser.version());
  let domTransitionPromise: Promise<DomPollResult> | null = null;

  page.on("console", (message) => {
    evidence.consoleMessages.push({
      type: message.type(),
      text: message.text(),
    });
  });
  page.on("pageerror", (error) => {
    evidence.pageErrors.push(error.message);
  });

  try {
    await test.step("Intercept and delay the product-list response", async () => {
      await page.route("**/api/products", async (route) => {
        evidence.productInterception.routeStartTimestamp = Date.now();
        const originalResponse = await route.fetch();
        const selectedDelay =
          3_000 + Math.floor(Math.random() * 3_001);
        evidence.productInterception.selectedDelayMs = selectedDelay;
        await new Promise<void>((resolve) => {
          setTimeout(resolve, selectedDelay);
        });

        await page.evaluate(() => {
          window.__q1ClickTimes = [];
          document.addEventListener(
            "click",
            (event) => {
              const target = event.target;
              if (
                target instanceof Element &&
                target.closest('[data-testid="size-selector"]')
              ) {
                const clickTimes = window.__q1ClickTimes;
                if (clickTimes) {
                  clickTimes.push(performance.now());
                }
              }
            },
            true,
          );
        });
        await route.fulfill({ response: originalResponse });
        evidence.productInterception.routeFulfillmentTimestamp = Date.now();
      });

      const responsePromise = page.waitForResponse(
        (response) => response.url().endsWith("/api/products"),
      );
      await page.goto("/");
      domTransitionPromise = page.evaluate<DomPollResult, { timeoutMs: number }>(
        pollDomState,
        { timeoutMs: 8_000 },
      );
      const productResponse = await responsePromise;
      await productResponse.finished();
      evidence.productInterception.browserResourceTiming =
        await getResourceTiming(page, "/api/products");

      expect(evidence.productInterception.selectedDelayMs).toBeGreaterThanOrEqual(3_000);
      expect(evidence.productInterception.selectedDelayMs).toBeLessThanOrEqual(6_000);
      evidence.assertions.push({
        name: "Product route delay is between 3 and 6 seconds",
        passed: true,
      });
    });

    await test.step("Observe bounded loading-state transitions", async () => {
      if (!domTransitionPromise) {
        throw new Error("DOM transition observer was not started");
      }
      const transition = await domTransitionPromise;
      evidence.domTransition = transition;

      expect(
        transition.states.some(
          (state) =>
            state.ariaBusy === "true" &&
            state.skeletonVisible &&
            state.productCount === 0,
        ),
      ).toBe(true);
      expect(transition.finalState.ariaBusy).toBe("false");
      expect(transition.finalState.skeletonVisible).toBe(false);
      expect(transition.finalState.productCount).toBeGreaterThan(0);
      evidence.assertions.push({
        name: "Busy and skeleton loading transition completed",
        passed: true,
      });
    });

    await test.step("Measure two real rapid size-selector clicks", async () => {
      const target = evidence.domTransition?.firstSizeSelectorBox;
      if (!target) {
        throw new Error("First size-selector target was not captured");
      }
      await clickSizeSelectorInteraction(page, target, "first size-selector interaction");
      await clickSizeSelectorInteraction(
        page,
        target,
        "second size-selector interaction",
      );

      const clickTimes = await page.evaluate(() => window.__q1ClickTimes ?? []);
      expect(clickTimes).toHaveLength(2);
      const [firstClickAt, secondClickAt] = clickTimes;
      if (firstClickAt === undefined || secondClickAt === undefined) {
        throw new Error("Two browser-side click timestamps were not recorded");
      }

      const skeletonRemovedAt = evidence.domTransition?.skeletonRemovedAt;
      if (skeletonRemovedAt === undefined) {
        throw new Error("Skeleton disappearance timestamp is unavailable");
      }

      const raceTiming = {
        skeletonRemovedAt,
        firstClickAt,
        secondClickAt,
        firstDeltaMs: firstClickAt - skeletonRemovedAt,
        secondDeltaMs: secondClickAt - skeletonRemovedAt,
        clickIntervalMs: secondClickAt - firstClickAt,
      };
      evidence.raceTiming = raceTiming;

      expect(raceTiming.firstDeltaMs).toBeLessThanOrEqual(100);
      expect(raceTiming.secondDeltaMs).toBeLessThanOrEqual(100);
      expect(raceTiming.clickIntervalMs).toBeLessThanOrEqual(100);
      expect(raceTiming.firstDeltaMs).toBeGreaterThanOrEqual(0);
      expect(raceTiming.secondDeltaMs).toBeGreaterThanOrEqual(0);
      evidence.assertions.push({
        name: "Two browser clicks occurred within 100 milliseconds",
        passed: true,
      });

      await expect(
        page.locator('[data-testid="size-selector"]').first().locator('[role="radio"]').first(),
      ).toHaveAttribute("aria-checked", "true");
    });

    await test.step("Add the selected product and open the cart", async () => {
      await page.locator('[data-add-product="trail-runner"]').click();
      await page.locator("#cart-link").click();
      await expect(page.locator("#cart-view")).toBeVisible();
      await expect(page.locator("#quantity-input")).toHaveValue("1");
      evidence.assertions.push({
        name: "Selected product was added and cart opened",
        passed: true,
      });
    });

    await test.step("Capture the valid cart state and corrupt the quantity response", async () => {
      const beforePath = path.join(evidenceDirectory, "cart-before-corruption.png");
      await mkdir(evidenceDirectory, { recursive: true });
      await page.screenshot({ path: beforePath, fullPage: true });
      evidence.screenshots.beforeCorruption = beforePath;
      await testInfo.attach("q1-cart-before-corruption", { path: beforePath });

      const injectedBody = JSON.stringify({
        quantity: 2.5,
        lineTotal: "invalid",
        status: "ok",
      });
      evidence.quantityInterception.injectedBody = injectedBody;

      await page.route("**/api/cart/quantity", async (route) => {
        evidence.quantityInterception.routeStartTimestamp = Date.now();
        const originalResponse = await route.fetch();
        evidence.quantityInterception.originalStatus = originalResponse.status();
        evidence.quantityInterception.originalBody = await originalResponse.text();
        evidence.quantityInterception.request = {
          method: route.request().method(),
          url: route.request().url(),
          postData: route.request().postData(),
        };
        await route.fulfill({
          response: originalResponse,
          body: injectedBody,
          headers: {
            ...originalResponse.headers(),
            "content-type": "application/json",
          },
        });
        evidence.quantityInterception.routeFulfillmentTimestamp = Date.now();
      });

      const responsePromise = page.waitForResponse(
        (response) => response.url().endsWith("/api/cart/quantity"),
      );
      await page.locator("#quantity-input").fill("2");
      await page.locator("#quantity-update").click();
      const quantityResponse = await responsePromise;
      await quantityResponse.finished();
      evidence.quantityInterception.browserResourceTiming =
        await getResourceTiming(page, "/api/cart/quantity");

      await expect(page.locator("#quantity-input")).toHaveValue("1");
      await expect(page.locator("#quantity-error")).toHaveText(
        "Unable to update quantity",
      );
      await expect(page.locator("#quantity-error")).toBeVisible();
      await expect(page.locator("#cart-view")).toBeVisible();
      await expect(page.locator("#quantity-update")).toBeEnabled();
      evidence.assertions.push({
        name: "Malformed quantity response preserved valid quantity",
        passed: true,
      });
    });

    await test.step("Capture fallback telemetry, errors, and visual evidence", async () => {
      evidence.telemetry = await page.evaluate(() => window.__q1Telemetry ?? []);
      expect(evidence.telemetry.some((entry) => entry.type === "invalid_quantity_response")).toBe(
        true,
      );
      expect(
        evidence.consoleMessages.some(
          (entry) =>
            entry.type === "error" &&
            entry.text.includes("[q1] invalid quantity response"),
        ),
      ).toBe(true);
      expect(evidence.pageErrors).toHaveLength(0);

      const afterPath = path.join(evidenceDirectory, "cart-after-corruption.png");
      await page.screenshot({ path: afterPath, fullPage: true });
      evidence.screenshots.afterCorruption = afterPath;
      await testInfo.attach("q1-cart-after-corruption", { path: afterPath });

      const baselinePath = testInfo.snapshotPath("cart-fallback");
      evidence.screenshots.baseline = baselinePath;
      await expect(page.locator("#cart-view")).toHaveScreenshot("cart-fallback");

      evidence.assertions.push({
        name: "Fallback telemetry and page error state were captured",
        passed: true,
      });
      evidence.assertions.push({
        name: "Cart fallback screenshot matches approved baseline",
        passed: true,
      });
    });

    evidence.status = "passed";
  } catch (error: unknown) {
    evidence.status = "failed";
    evidence.error = error instanceof Error ? error.message : String(error);
    throw error;
  } finally {
    const evidencePath = await writeEvidence(evidenceDirectory, evidence);
    await testInfo.attach("q1-evidence", { path: evidencePath });
  }
});
