export const SHADOW_PATHFINDER_SCRIPT = `
(() => {
  const instrumentation = window.__Q3_TEST_INSTRUMENTATION__;
  if (!instrumentation) {
    throw new Error("Q3 test instrumentation is unavailable");
  }

  const closedRoot = instrumentation.getClosedRoot("nested-closed");
  if (!closedRoot) {
    throw new Error("Registered closed root is unavailable");
  }

  const main = document.querySelector("main");
  if (!main) {
    throw new Error("Main fixture is unavailable");
  }

  const outerHost = main.querySelector(
    '[role="region"][aria-label="Open outer root"]',
  );
  if (!outerHost || !outerHost.shadowRoot) {
    throw new Error("Open outer root is unavailable");
  }

  const innerHost = outerHost.shadowRoot.querySelector(
    '[role="region"][aria-label="Open inner root"]',
  );
  if (!innerHost || !innerHost.shadowRoot) {
    throw new Error("Open inner root is unavailable");
  }

  const closedHost = innerHost.shadowRoot.querySelector(
    '[role="region"][aria-label="Closed boundary"]',
  );
  if (!closedHost || closedHost.shadowRoot !== null) {
    throw new Error("Closed root boundary was not preserved");
  }

  const target = closedRoot.querySelector('[role="radio"][aria-checked="true"]');
  if (!target) {
    throw new Error("Semantic target is unavailable");
  }

  return {
    role: target.getAttribute("role"),
    ariaChecked: target.getAttribute("aria-checked"),
    ariaLive: target.getAttribute("aria-live"),
    id: target.id,
  };
})()
`;
