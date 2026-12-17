import { filterProducts } from "./search.js";
import { addItem, removeItem, summarize } from "./cart.js";
import { loadCart, saveCart } from "./storage.js";

const productList = document.querySelector("#products");
const productCount = document.querySelector("#count");
let message = document.querySelector("#message");
const searchInput = document.querySelector("#search");
const resetButton = document.querySelector("#reset");
const cartList = document.querySelector("#cart");
const summary = document.querySelector("#summary");
const state = { cart: [] };
const originalProducts = [];
const photos = {
  P01: { src: "images/mug_photo.png", alt: "베이지색 머그컵" },
  P02: { src: "images/pouch_photo.png", alt: "베이지색 지퍼 파우치" },
  P03: { src: "images/desk_scene.png", alt: "회색 노트" },
};
const priceFormatter = new Intl.NumberFormat("ko-KR");

if (!message) {
  message = document.createElement("p");
  message.id = "message";
  message.setAttribute("role", "status");
  productList.before(message);
}

function setMessage(text) {
  message.textContent = text;
}

function createProductCard(product) {
  const item = document.createElement("li");
  item.className = "product-card";

  const image = document.createElement("div");
  image.className = "product-image";

  const number = document.createElement("span");
  number.className = "product-number";
  number.textContent = product.id ?? "";

  image.append(number);
  const photo = Object.prototype.hasOwnProperty.call(photos, product.id)
    ? photos[product.id]
    : null;
  if (photo) {
    const picture = document.createElement("img");
    picture.className = "product-photo";
    picture.src = photo.src;
    picture.alt = photo.alt;
    image.append(picture);
  } else {
    const icon = document.createElement("span");
    icon.className = "product-icon";
    icon.textContent = "✳";
    icon.setAttribute("aria-hidden", "true");
    image.append(icon);
  }

  const detail = document.createElement("div");
  detail.className = "product-detail";

  const category = document.createElement("p");
  category.className = "product-category";
  category.textContent = "BARAM EVERYDAY";

  const name = document.createElement("h3");
  name.textContent = product.name ?? "";

  const price = document.createElement("p");
  price.className = "product-price";
  price.textContent = `${priceFormatter.format(product.price)}원`;

  const button = document.createElement("button");
  button.type = "button";
  button.className = "product-button";
  button.textContent = `${product.name} 담기`;
  button.addEventListener("click", () => {
    update(() => addItem(state.cart, product.id, 1));
  });

  detail.append(category, name, price, button);
  item.append(image, detail);
  return item;
}

function renderProducts(products) {
  productList.replaceChildren(...products.map(createProductCard));
  if (productCount) {
    productCount.textContent = `상품 ${products.length}개`;
  }
}

function renderCart() {
  if (!cartList) {
    return;
  }

  cartList.replaceChildren();

  if (state.cart.length === 0) {
    if (summary) {
      summary.textContent = "장바구니가 비어 있습니다.";
    }
    return;
  }

  if (summary) {
    const { subtotal, shipping, payable } = summarize(
      state.cart,
      originalProducts
    );
    summary.textContent =
      `소계 ${priceFormatter.format(subtotal)}원 · ` +
      `배송비 ${priceFormatter.format(shipping)}원 · ` +
      `합계 ${priceFormatter.format(payable)}원`;
  }

  const items = state.cart.map((item) => {
    const product = originalProducts.find(
      (candidate) => candidate.id === item.productId
    );
    const name = product?.name ?? item.productId;
    const row = document.createElement("li");
    row.className = "cart-item";

    const productInfo = document.createElement("p");
    productInfo.textContent = product
      ? `${name} ${priceFormatter.format(product.price)}원`
      : `${name}`;

    const label = document.createElement("label");
    label.setAttribute("for", `quantity-${item.productId}`);
    label.textContent = `${name} 수량`;

    const quantity = document.createElement("input");
    quantity.id = `quantity-${item.productId}`;
    quantity.type = "number";
    quantity.min = "1";
    quantity.max = "99";
    quantity.step = "1";
    quantity.value = String(item.quantity);
    quantity.addEventListener("change", () => {
      update(
        () => {
          const cartItem = state.cart.find(
            (candidate) => candidate.productId === item.productId
          );
          if (cartItem) {
            cartItem.quantity = parseInt(quantity.value, 10);
          }
          return state.cart;
        },
        quantity
      );
    });

    const remove = document.createElement("button");
    remove.type = "button";
    remove.textContent = `${name} 삭제`;
    remove.addEventListener("click", () => {
      update(() => removeItem(state.cart, item.productId));
    });

    row.append(productInfo, label, quantity, remove);
    return row;
  });

  cartList.replaceChildren(...items);
}

function update(change, quantityInput) {
  try {
    state.cart = change();
  } catch (error) {
    const match = /허용되지 않는 수량:\s*(.+)$/.exec(error.message);
    const value = match ? match[1] : "";
    setMessage(
      `허용되지 않는 수량: ${value} (1~99 사이의 정수만 입력할 수 있습니다)`
    );
    if (quantityInput) {
      quantityInput.value = "1";
    }
    return;
  }

  try {
    saveCart(localStorage, state.cart);
    setMessage("");
  } catch (error) {
    console.error("장바구니를 저장하는 중 오류가 발생했습니다.", error);
    setMessage("장바구니를 저장하지 못했습니다.");
  }

  renderCart();
}

renderCart();

function renderSearchResults() {
  const filteredProducts = filterProducts(originalProducts, searchInput?.value);
  renderProducts(filteredProducts);

  if (filteredProducts.length === 0) {
    setMessage("검색 결과가 없습니다. 검색 초기화를 눌러 전체 상품을 보세요.");
  } else {
    setMessage("");
  }
}

if (searchInput) {
  searchInput.addEventListener("input", renderSearchResults);
}

if (resetButton && searchInput) {
  resetButton.addEventListener("click", () => {
    searchInput.value = "";
    setMessage("");
    renderProducts(originalProducts);
  });
}

async function loadProducts() {
  setMessage("");
  renderProducts([]);

  try {
    const response = await fetch("./products.json");
    if (!response.ok) {
      setMessage(`상품 데이터를 불러오지 못했습니다. (HTTP ${response.status})`);
      return;
    }

    const products = await response.json();
    if (!Array.isArray(products)) {
      setMessage("상품 데이터 형식이 올바르지 않습니다.");
      return;
    }

    const validProducts = products.filter(
      (product) =>
        product !== null &&
        typeof product === "object" &&
        Number.isInteger(product.price) &&
        product.price >= 0
    );

    if (validProducts.length === 0) {
      setMessage("등록된 상품이 없습니다.");
      return;
    }

    originalProducts.push(...validProducts);
    if (typeof localStorage !== "undefined") {
      const restoredCart = loadCart(localStorage, originalProducts);
      state.cart = restoredCart.cart;
      setMessage(restoredCart.warning || "");
    }
    renderCart();
    renderProducts(originalProducts);
  } catch (error) {
    console.error("상품 데이터를 불러오는 중 오류가 발생했습니다.", error);
    setMessage("상품 데이터를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.");
  }
}

loadProducts();
