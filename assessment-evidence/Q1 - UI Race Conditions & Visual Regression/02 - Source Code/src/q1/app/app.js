const state = {
  products: [],
  cart: null,
  selectedSizeByProduct: new Map(),
};

window.__q1Telemetry = [];

const productList = document.querySelector("#product-list");
const productSkeleton = document.querySelector("#product-skeleton");
const productsStatus = document.querySelector("#products-status");
const productsView = document.querySelector("#products-view");
const cartView = document.querySelector("#cart-view");
const cartCount = document.querySelector("#cart-count");
const cartEmpty = document.querySelector("#cart-empty");
const cartItem = document.querySelector("#cart-item");
const cartProductName = document.querySelector("#cart-product-name");
const cartProductPrice = document.querySelector("#cart-product-price");
const cartSize = document.querySelector("#cart-size");
const quantityInput = document.querySelector("#quantity-input");
const quantityUpdate = document.querySelector("#quantity-update");
const quantityError = document.querySelector("#quantity-error");
const quantityStatus = document.querySelector("#quantity-status");

function recordTelemetry(type, details = {}) {
  const entry = {
    type,
    timestamp: performance.now(),
    ...details,
  };
  window.__q1Telemetry.push(entry);
  console.info("[q1] telemetry", entry);
}

function setBusy(isBusy) {
  productList.setAttribute("aria-busy", String(isBusy));
  productSkeleton.hidden = !isBusy;
}

function createSizeSelector(product) {
  const selector = document.createElement("div");
  selector.className = "size-selector";
  selector.dataset.testid = "size-selector";
  selector.setAttribute("role", "radiogroup");
  selector.setAttribute("aria-label", `Select size for ${product.name}`);

  for (const size of product.sizes) {
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.size = size;
    button.setAttribute("role", "radio");
    button.setAttribute("aria-checked", "false");
    button.textContent = size;
    button.addEventListener("click", () => {
      for (const sibling of selector.querySelectorAll('[role="radio"]')) {
        sibling.setAttribute("aria-checked", "false");
      }
      button.setAttribute("aria-checked", "true");
      state.selectedSizeByProduct.set(product.id, size);
      const addButton = document.querySelector(`[data-add-product="${product.id}"]`);
      addButton.disabled = false;
      recordTelemetry("size_selected", { productId: product.id, size });
    });
    selector.append(button);
  }

  return selector;
}

function renderProducts() {
  productList.replaceChildren();

  for (const product of state.products) {
    const card = document.createElement("article");
    card.className = "product-card";
    card.dataset.productId = product.id;

    const title = document.createElement("h2");
    title.textContent = product.name;

    const price = document.createElement("p");
    price.textContent = `$${product.price.toFixed(2)}`;

    const addButton = document.createElement("button");
    addButton.type = "button";
    addButton.className = "add-button";
    addButton.dataset.addProduct = product.id;
    addButton.textContent = "Add to cart";
    addButton.disabled = true;
    addButton.addEventListener("click", () => {
      const selectedSize = state.selectedSizeByProduct.get(product.id);
      if (!selectedSize) {
        return;
      }
      state.cart = {
        product,
        size: selectedSize,
        quantity: 1,
      };
      cartCount.textContent = "1";
      cartCount.setAttribute("aria-label", "Cart item count: 1");
      recordTelemetry("product_added", {
        productId: product.id,
        size: selectedSize,
      });
      showCart();
    });

    card.append(title, price, createSizeSelector(product), addButton);
    productList.append(card);
  }
}

function showProducts() {
  productsView.hidden = false;
  cartView.hidden = true;
}

function showCart() {
  productsView.hidden = true;
  cartView.hidden = false;

  if (!state.cart) {
    cartEmpty.hidden = false;
    cartItem.hidden = true;
    return;
  }

  cartEmpty.hidden = true;
  cartItem.hidden = false;
  cartProductName.textContent = state.cart.product.name;
  cartProductPrice.textContent = `$${state.cart.product.price.toFixed(2)} each`;
  cartSize.textContent = state.cart.size;
  quantityInput.value = String(state.cart.quantity);
  quantityError.hidden = true;
  quantityError.textContent = "";
  quantityStatus.textContent = "";
}

function isValidQuantityResponse(payload) {
  return (
    payload !== null &&
    typeof payload === "object" &&
    Number.isInteger(payload.quantity) &&
    payload.quantity >= 1 &&
    typeof payload.lineTotal === "number" &&
    Number.isFinite(payload.lineTotal) &&
    payload.status === "ok"
  );
}

async function updateQuantity() {
  if (!state.cart) {
    return;
  }

  const requestedQuantity = Number(quantityInput.value);
  quantityUpdate.disabled = true;
  quantityError.hidden = true;
  quantityStatus.textContent = "Updating quantity...";

  try {
    const response = await fetch("/api/cart/quantity", {
      method: "PUT",
      headers: {
        "content-type": "application/json",
      },
      body: JSON.stringify({
        productId: state.cart.product.id,
        quantity: requestedQuantity,
      }),
    });

    if (!response.ok) {
      throw new Error(`Quantity API returned ${response.status}`);
    }

    const payload = await response.json();
    if (!isValidQuantityResponse(payload)) {
      throw new Error("Invalid quantity response schema");
    }

    state.cart.quantity = payload.quantity;
    quantityInput.value = String(payload.quantity);
    quantityStatus.textContent = `Quantity updated to ${payload.quantity}`;
    recordTelemetry("quantity_updated", { quantity: payload.quantity });
  } catch (error) {
    const reason = error instanceof Error ? error.message : "Unknown quantity error";
    quantityInput.value = String(state.cart.quantity);
    quantityError.textContent = "Unable to update quantity";
    quantityError.hidden = false;
    quantityStatus.textContent = "";
    window.__q1Telemetry.push({
      type: "invalid_quantity_response",
      timestamp: performance.now(),
      reason,
    });
    console.error("[q1] invalid quantity response", { reason });
  } finally {
    quantityUpdate.disabled = false;
  }
}

async function loadProducts() {
  setBusy(true);
  productsStatus.textContent = "Loading products...";

  try {
    const response = await fetch("/api/products");
    if (!response.ok) {
      throw new Error(`Products API returned ${response.status}`);
    }
    state.products = await response.json();
    renderProducts();
    setBusy(false);
    productsStatus.textContent = `${state.products.length} products loaded`;
    recordTelemetry("products_loaded", { count: state.products.length });
  } catch (error) {
    const reason = error instanceof Error ? error.message : "Unknown products error";
    setBusy(false);
    productList.replaceChildren();
    productsStatus.textContent = "Unable to load products";
    recordTelemetry("products_load_failed", { reason });
    console.error("[q1] products load failed", { reason });
  }
}

document.querySelector("#products-link").addEventListener("click", showProducts);
document.querySelector("#cart-link").addEventListener("click", showCart);
document.querySelector("#continue-shopping").addEventListener("click", showProducts);
quantityUpdate.addEventListener("click", updateQuantity);

loadProducts();
