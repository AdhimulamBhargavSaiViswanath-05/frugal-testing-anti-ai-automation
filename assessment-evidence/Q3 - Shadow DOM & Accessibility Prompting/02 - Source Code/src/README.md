# Q3 – Dynamic Shadow DOM and Semantic Prompting

This fixture demonstrates nested open Shadow DOM, a genuine closed Shadow DOM boundary, and
controlled test-only instrumentation.

## Commands

```text
npm run test:q3
```

The Playwright configuration starts the fixture on `127.0.0.1:3003`.

## Limitation

Ordinary external JavaScript cannot traverse a genuine closed root through `element.shadowRoot`.
The fixture proves this by observing `closedHost.shadowRoot === null`.

The test-only `window.__Q3_TEST_INSTRUMENTATION__` hook registers the closed root when the fixture
creates it. This controlled hook is not a browser bypass and is only valid for the test fixture.

The raw vanilla JavaScript pathfinder traverses open roots dynamically through semantic host
roles and accessible labels. It uses the registered closed root and identifies the target by
`role="radio"` and `aria-checked="true"` rather than changing IDs, CSS classes, or positions.

The advanced system prompt is stored at
`src/q3/prompts/accessibility-system-prompt.md`.
