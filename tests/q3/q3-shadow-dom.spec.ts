import { readFile } from "node:fs/promises";
import { expect, test } from "@playwright/test";
import { SHADOW_PATHFINDER_SCRIPT } from "../../src/q3/helpers/shadow-pathfinder.js";

declare global {
  interface Window {
    __Q3_TEST_INSTRUMENTATION__?: {
      getClosedRoot(name: string): ShadowRoot | null;
    };
  }
}

test("ordinary JavaScript cannot traverse a genuine closed root", async ({ page }) => {
  await page.goto("/");
  const closedRoot = await page.evaluate(() => {
    const host = document.querySelector("main")?.children.item(2);
    return host?.shadowRoot;
  });
  expect(closedRoot).toBeNull();
});

test("raw pathfinder traverses nested open roots and registered closed root", async ({ page }) => {
  await page.goto("/");
  const result = await page.evaluate(
    (script) => new Function(`return (${script})`)(),
    SHADOW_PATHFINDER_SCRIPT,
  );
  expect(result).toEqual({
    role: "radio",
    ariaChecked: "true",
    ariaLive: "polite",
    id: expect.stringMatching(/^target-/),
  });
});

test("system prompt restricts selectors and requires safe semantic behavior", async () => {
  const prompt = await readFile(
    "src/q3/prompts/accessibility-system-prompt.md",
    "utf8",
  );
  expect(prompt).toContain("accessible roles");
  expect(prompt).toContain("aria-checked");
  expect(prompt).toContain("aria-live");
  expect(prompt).toContain("Never use CSS classes");
  expect(prompt).toContain("absolute XPath");
  expect(prompt).toContain("Re-evaluate semantic state");
  expect(prompt).toContain("Never guess");
  expect(prompt.toLowerCase()).toContain("genuine closed shadow dom");
});
