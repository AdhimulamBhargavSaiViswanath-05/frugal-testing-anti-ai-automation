import { expect, test, type Page } from "@playwright/test";
import {
  runClickInteraction,
  type ClickTarget,
} from "../../src/q1/helpers/click-interaction.js";

declare global {
  interface Window {
    __q1ClickTimes?: number[];
  }
}

async function installClickHistory(page: Page): Promise<void> {
  await page.evaluate(() => {
    window.__q1ClickTimes = [];
    document.addEventListener(
      "click",
      (event) => {
        const target = event.target;
        if (target instanceof Element && target.closest("#target")) {
          window.__q1ClickTimes?.push(performance.now());
        }
      },
      true,
    );
  });
}

async function getTarget(page: Page): Promise<ClickTarget> {
  const box = await page.locator("#target").boundingBox();
  if (!box) {
    throw new Error("Controlled click target is unavailable");
  }
  return box;
}

async function getEventCount(page: Page): Promise<number> {
  return page.evaluate(() => window.__q1ClickTimes?.length ?? 0);
}

test("second interaction transient failure retries only the missing second click", async ({
  page,
}) => {
  await page.setContent('<button id="target" type="button">Controlled target</button>');
  await installClickHistory(page);
  const target = await getTarget(page);
  let secondAttempts = 0;

  await runClickInteraction({
    interactionName: "first interaction",
    target,
    attemptLimit: 3,
    getRetryTarget: async () => target,
    clickAction: async (_attempt, x, y) => {
      await page.mouse.click(x, y);
    },
    getEventCount: async () => getEventCount(page),
  });

  await runClickInteraction({
    interactionName: "second interaction",
    target,
    attemptLimit: 3,
    getRetryTarget: async () => target,
    clickAction: async (attempt, x, y) => {
      secondAttempts += 1;
      if (attempt === 1) {
        throw new Error("intercepts pointer events");
      }
      await page.mouse.click(x, y);
    },
    getEventCount: async () => getEventCount(page),
  });

  const clickTimes = await page.evaluate(() => window.__q1ClickTimes ?? []);
  expect(secondAttempts).toBe(2);
  expect(clickTimes).toHaveLength(2);
  expect(clickTimes[1]).toBeGreaterThanOrEqual(clickTimes[0] ?? 0);
});

test("uncertain dispatch fails without a blind retry", async ({ page }) => {
  await page.setContent('<button id="target" type="button">Controlled target</button>');
  await installClickHistory(page);
  const target = await getTarget(page);
  let attempts = 0;

  await expect(
    runClickInteraction({
      interactionName: "uncertain interaction",
      target,
      attemptLimit: 3,
      getRetryTarget: async () => target,
      clickAction: async (_attempt, x, y) => {
        attempts += 1;
        await page.mouse.click(x, y);
        throw new Error("intercepts pointer events");
      },
      getEventCount: async () => getEventCount(page),
    }),
  ).rejects.toThrow("dispatch status is uncertain");

  expect(attempts).toBe(1);
  expect(await getEventCount(page)).toBe(1);
});
