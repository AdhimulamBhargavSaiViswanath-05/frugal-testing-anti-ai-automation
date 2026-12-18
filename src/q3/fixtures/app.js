/* global document, window */

const suffix = String(Date.now());
window.__Q3_TEST_INSTRUMENTATION__ = {
  closedRoots: new Map(),
  registerClosedRoot(name, root) {
    this.closedRoots.set(name, root);
  },
  getClosedRoot(name) {
    return this.closedRoots.get(name) ?? null;
  },
};

const outerHost = document.querySelector("#open-outer-host");
outerHost.id = `outer-${suffix}`;
const outerRoot = outerHost.attachShadow({ mode: "open" });

const innerHost = document.createElement("section");
innerHost.id = `inner-${suffix}`;
outerRoot.append(innerHost);
const innerRoot = innerHost.attachShadow({ mode: "open" });

const closedHost = document.createElement("div");
closedHost.id = `closed-${suffix}`;
innerRoot.append(closedHost);
const closedRoot = closedHost.attachShadow({ mode: "closed" });
window.__Q3_TEST_INSTRUMENTATION__.registerClosedRoot("nested-closed", closedRoot);

const target = document.createElement("button");
target.id = `target-${suffix}`;
target.setAttribute("role", "radio");
target.setAttribute("aria-checked", "true");
target.setAttribute("aria-live", "polite");
target.textContent = "Semantic target";
closedRoot.append(target);

document.querySelector("#closed-status").textContent =
  "Closed root registered through test instrumentation";
