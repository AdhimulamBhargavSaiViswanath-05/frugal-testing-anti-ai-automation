# Q1 – UI Race Conditions and Visual Regressions

This fixture is a controlled local e-commerce application. It is not a test of the real
production Frugal Testing application.

## Architecture

- `app/index.html`, `app/styles.css`, and `app/app.js` implement semantic product and cart UI.
- `mock-server/server.ts` serves the UI and provides `/api/products` and
  `/api/cart/quantity`.
- `helpers/dom-polling.ts` is a browser-side bounded MutationObserver/requestAnimationFrame
  poller.
- `helpers/click-interaction.ts` handles each click independently with persistent browser event
  history and safe uncertain-dispatch diagnostics.
- `helpers/circuit-breaker.ts` retries only recognised transient Playwright actionability
  failures.
- `tests/q1/q1-ui.spec.ts` performs the actual routed browser test and writes evidence.

## API endpoints

### `GET /api/products`

Returns two products with prices and selectable sizes.

### `PUT /api/cart/quantity`

Accepts an integer positive `quantity` and `productId`. Returns the valid quantity, line total,
and `status: "ok"`. Invalid requests return a 400 response.

## Network interception

The test routes `**/api/products` through `page.route()`, calls `route.fetch()` to obtain the
original response, selects a random 3,000–6,000 ms delay, waits for that delay, and fulfills the
intercepted response. The server-side endpoint is not used as the delay mechanism.

Evidence records route start, selected delay, route fulfillment, and browser resource timing.

## DOM polling

The browser-side poller observes `#product-list` with a `MutationObserver` and a bounded
`requestAnimationFrame` loop. It records:

- `aria-busy="true"` with a visible skeleton
- `aria-busy="false"` with a removed skeleton
- A positive product count

A bounded timeout rejects explicitly if the transition does not occur. The timeout is a failure
boundary, not an arbitrary DOM-check sleep.

## Race reproduction

After the skeleton disappears, the test uses the first product's size-selector box captured by
the DOM poller to perform two independent real `page.mouse.click()` interactions. A retry
re-queries the locator for that interaction. Browser-side `performance.now()` values record both
click events. The test asserts:

- First click is no more than 100 ms after skeleton removal.
- Second click is no more than 100 ms after skeleton removal.
- The click interval is no more than 100 ms.

The test does not dispatch synthetic click events to claim a physical interaction.

## Circuit-breaker behavior

The test handles the first and second size-selector interactions independently. The browser-side
click-event history is initialized once and remains persistent across every attempt; no retry
clears it.

The helper limits retries to three attempts and retries only recognized transient errors that
are known to occur before dispatch:

- Detached or unavailable elements
- Unstable elements
- Pointer interception

The first attempt uses the size-selector box captured by the DOM poller. A retry re-queries the
locator and repeats only that interaction. Before and after each attempt, the helper compares
the persistent browser event count:

- An unchanged count with a recognized pre-dispatch error permits one bounded retry.
- A changed count after an exception is diagnosed as uncertain dispatch and fails without retry.
- A successful action must increase the count by exactly one.
- A successful action that produces no event or multiple events is also diagnosed as uncertain
  dispatch and fails without retry.

This approach cannot classify every browser or protocol exception with certainty. If dispatch
status cannot be established from the persistent event history, the helper fails with a clear
diagnostic instead of repeating the action blindly.

The main test asserts that the complete interaction window contains exactly two real browser
click events. It preserves the original `performance.now()` timestamps and asserts:

- First click is no more than 100 ms after skeleton removal.
- Second click is no more than 100 ms after skeleton removal.
- The click interval is no more than 100 ms.

The test does not move or fabricate timestamps to accommodate a retry. If a retry occurs after
the 100 ms window, the timing assertions fail and preserve the actual measurements.

The focused fault-injection test covers two scenarios:

1. The second interaction's first attempt throws `intercepts pointer events` before dispatch.
   The event count remains unchanged, only the second interaction retries, and exactly two
   browser click events remain.
2. An action performs a real click and then throws a recognized transient error. The event count
   changes, so dispatch is uncertain; the helper fails without retry and the test confirms that
   only one attempt occurred.

If retries fail, the final error is rethrown. Assertions are never converted into passes.

### Selenium versus Playwright

Selenium's `StaleElementReferenceException` is associated with a previously returned
WebElement handle becoming detached. Playwright locators are lazy selector descriptions and
re-resolve targets for actions. Playwright does not throw Selenium's stale-element exception
for the same reason. It can still produce timeout/actionability errors when an element repeatedly
detaches or is intercepted.

## Corrupted quantity response

The test routes `**/api/cart/quantity`, obtains the original response, and fulfills it with:

```json
{
  "quantity": 2.5,
  "lineTotal": "invalid",
  "status": "ok"
}
```

The exact injected body is retained in evidence. The browser validates the response before
changing state. Invalid data preserves the last valid quantity, displays
`Unable to update quantity`, records redacted telemetry, and avoids an unhandled application
crash.

An explicit fallback is preferable to silently accepting invalid data because it prevents a
malformed server response from corrupting cart state or hiding a server/client contract failure.

## Visual regression

`toHaveScreenshot("cart-fallback")` compares the cart fallback state against:

```text
tests/q1/baselines/cart-fallback-chromium.png
```

The baseline uses Chromium and the Playwright desktop viewport configured in
`config/playwright.q1.config.ts`. A difference indicates that the fallback state changed,
including layout, message visibility, or cart control appearance.

Generate an initial baseline only from an actual passing test run:

```text
npm run test:q1 -- --update-snapshots
```

Review the generated image before retaining it. Never update a baseline automatically as a
substitute for diagnosing a visual regression. Subsequent runs compare against the reviewed
baseline.

## Execution

The Q1 Playwright configuration starts the local server automatically:

```text
npm run test:q1
```

For detailed output:

```text
npm run test:q1 -- --reporter=list
```

The test writes evidence to:

```text
artifacts/runs/<run-id>/q1/
```

Set `Q1_RUN_ID` to choose a stable run ID.

## Known limitations

- This fixture demonstrates local behavior; it does not prove production application behavior.
- The random route delay makes the test duration variable.
- A 100 ms physical interaction can be affected by host scheduling. If the real measured
  interval exceeds 100 ms, the test fails and preserves the actual measurements.
- The visual baseline is browser/viewport-specific.
