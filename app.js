import { addItem, isValidQuantity, removeItem, setQuantity, summarize } from "./cart.js";
import { categories, products as defaultProducts } from "./products.js";
import { loadProducts, saveProducts } from "./product-storage.js";
import { filterProducts } from "./search.js";
import { loadCart, saveCart } from "./storage.js";

const priceFormatter = new Intl.NumberFormat("ko-KR");
const demoReviews = [
  ["민지", "색감이 차분해서 매일 쓰고 있어요."],
  ["공부하는 하루", "작은 문구 하나로 책상이 산뜻해졌어요."],
  ["노트 수집가", "친구에게 선물하기 좋은 구성이에요."],
];
const colorValues = {
  크림: "#fff1d2",
  민트: "#b8e7c6",
  라벤더: "#d9c8ff",
  핑크: "#f5c9ca",
  옐로우: "#ffe98a",
  블루: "#c9e2f2",
};

export function discountPercent(product) {
  if (!product.originalPrice || product.originalPrice <= product.price) {
    return 0;
  }
  return Math.round((1 - product.price / product.originalPrice) * 100);
}

export function sortProducts(items, sortBy = "popular") {
  const sorted = items.slice();
  if (sortBy === "price-low") {
    return sorted.sort((a, b) => a.price - b.price);
  }
  if (sortBy === "price-high") {
    return sorted.sort((a, b) => b.price - a.price);
  }
  if (sortBy === "new") {
    return sorted.sort((a, b) => Number(b.isNew) - Number(a.isNew));
  }
  return sorted.sort(
    (a, b) =>
      Number(b.isBest) - Number(a.isBest) ||
      b.reviewCount - a.reviewCount ||
      b.rating - a.rating
  );
}

export function getProductGalleryImages(product) {
  const images = [product.image, ...(Array.isArray(product.images) ? product.images : [])];
  return [...new Set(images.filter(Boolean))];
}

function formatPrice(value) {
  return `${priceFormatter.format(value)}원`;
}

function setMessage(element, text) {
  if (element) {
    element.textContent = text;
  }
}

function getCategoryTone(category) {
  const index = Math.max(0, categories.indexOf(category));
  return `tone-${index % 4}`;
}

function createArtwork(product, className = "product-card__media") {
  const artwork = document.createElement("div");
  artwork.className = `${className} ${getCategoryTone(product.category)}`;
  artwork.setAttribute("role", "img");
  artwork.setAttribute("aria-label", `${product.name} 이미지`);

  const image = document.createElement("img");
  image.className = "product-card__image";
  image.src = product.image || "images/placeholder.png";
  image.alt = "";
  image.loading = "lazy";
  image.addEventListener("error", () => image.remove());
  artwork.append(image);
  return artwork;
}

function createBadges(product) {
  const badges = document.createElement("div");
  badges.className = "product-card__badges";
  if (product.isNew) {
    const badge = document.createElement("span");
    badge.className = "product-badge product-badge--new";
    badge.textContent = "NEW";
    badges.append(badge);
  }
  if (product.isBest) {
    const badge = document.createElement("span");
    badge.className = "product-badge product-badge--best";
    badge.textContent = "BEST";
    badges.append(badge);
  }
  if (product.stock <= 0) {
    const badge = document.createElement("span");
    badge.className = "product-badge product-badge--soldout";
    badge.textContent = "품절";
    badges.append(badge);
  }
  return badges;
}

function createColorDots(product) {
  const colors = document.createElement("div");
  colors.className = "product-card__colors";
  colors.setAttribute("role", "group");
  colors.setAttribute("aria-label", `${product.name} 색상 선택`);

  (product.colors || []).forEach((color, index) => {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.className = "color-dot";
    dot.style.setProperty("--dot-color", colorValues[color] || "#eee7da");
    dot.setAttribute("aria-label", `${product.name} ${color} 색상`);
    dot.setAttribute("aria-pressed", String(index === 0));
    dot.addEventListener("click", () => {
      colors.querySelectorAll(".color-dot").forEach((item) => {
        item.setAttribute("aria-pressed", String(item === dot));
      });
    });
    colors.append(dot);
  });
  return colors;
}

function currentCart(catalog) {
  return loadCart(window.localStorage, catalog).cart;
}

function updateCartBadges(catalog) {
  const cart = currentCart(catalog);
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  document.querySelectorAll("[data-cart-count]").forEach((badge) => {
    badge.textContent = String(count);
  });
}

function addManyToCart(catalog, additions) {
  let nextCart = currentCart(catalog);
  additions.forEach(({ product, quantity }) => {
    const existing = nextCart.find((item) => item.productId === product.id);
    const nextQuantity = (existing?.quantity || 0) + quantity;
    if (product.stock < nextQuantity) {
      throw new RangeError(`${product.name} 재고가 부족합니다.`);
    }
    nextCart = addItem(nextCart, product.id, quantity);
  });
  saveCart(window.localStorage, nextCart);
  updateCartBadges(catalog);
  return nextCart;
}

function addButtonFeedback(button) {
  const originalText = button.textContent;
  button.textContent = "담았어요 ✓";
  window.setTimeout(() => {
    button.textContent = originalText;
  }, 1100);
}

function createProductCard(product, catalog, statusElement) {
  const item = document.createElement("li");
  item.className = "product-card";

  const media = createArtwork(product);
  media.append(createBadges(product));

  const body = document.createElement("div");
  body.className = "product-card__body";

  const category = document.createElement("p");
  category.className = "product-card__category";
  category.textContent = product.category;

  const link = document.createElement("a");
  link.className = "product-card__link";
  link.href = `product.html?id=${encodeURIComponent(product.id)}`;
  link.setAttribute("aria-label", `${product.name} 상세 페이지`);
  link.append(media);

  const name = document.createElement("h3");
  name.className = "product-card__name";
  name.textContent = product.name;

  const rating = document.createElement("p");
  rating.className = "product-card__rating";
  rating.textContent = `★ ${Number(product.rating || 0).toFixed(1)}`;
  const ratingCount = document.createElement("span");
  ratingCount.textContent = `후기 ${product.reviewCount || 0}`;
  rating.append(ratingCount);

  const price = document.createElement("div");
  price.className = "product-card__price";
  const currentPrice = document.createElement("strong");
  currentPrice.textContent = formatPrice(product.price);
  price.append(currentPrice);
  if (product.originalPrice > product.price) {
    const originalPrice = document.createElement("del");
    originalPrice.textContent = formatPrice(product.originalPrice);
    const discount = document.createElement("span");
    discount.className = "discount-rate";
    discount.textContent = `${discountPercent(product)}%`;
    price.append(originalPrice, discount);
  }

  body.append(category, name, rating, price);
  link.append(body);

  const addButton = document.createElement("button");
  addButton.className = "product-card__add";
  addButton.type = "button";
  addButton.textContent = product.stock > 0 ? "담기" : "품절";
  addButton.setAttribute("aria-label", `${product.name} 장바구니에 담기`);
  addButton.disabled = product.stock <= 0;
  addButton.addEventListener("click", () => {
    try {
      addManyToCart(catalog, [{ product, quantity: 1 }]);
      setMessage(statusElement, `${product.name}을(를) 장바구니에 담았습니다.`);
      addButtonFeedback(addButton);
    } catch (error) {
      setMessage(statusElement, error.message);
    }
  });

  item.append(link, createColorDots(product), addButton);
  return item;
}

function renderProductGrid(container, items, catalog, statusElement) {
  if (!container) {
    return;
  }
  container.replaceChildren(
    ...items.map((product) => createProductCard(product, catalog, statusElement))
  );
}

function renderReviews(container, product) {
  if (!container) {
    return;
  }
  const reviews = demoReviews.map(([name, text], index) => {
    const card = document.createElement("blockquote");
    card.className = "review-card";
    const stars = document.createElement("span");
    stars.className = "review-stars";
    stars.textContent = "★★★★★";
    stars.setAttribute("aria-label", "별점 5점");
    const content = document.createElement("p");
    content.textContent = `${product.name}: ${text}`;
    const author = document.createElement("cite");
    author.textContent = `— ${name} · 예시 후기 ${index + 1}`;
    card.append(stars, content, author);
    return card;
  });
  container.replaceChildren(...reviews);
}

function initializeHome(catalog) {
  const best = sortProducts(catalog.filter((product) => product.isBest)).slice(0, 8);
  renderProductGrid(document.querySelector("#best-products"), best, catalog);

  const list = document.querySelector("#custom-set-list");
  const total = document.querySelector("#custom-set-total");
  const addButton = document.querySelector("#custom-set-add");
  const message = document.querySelector("#custom-set-message");
  if (!list || !total || !addButton) {
    return;
  }

  const choices = sortProducts(catalog.filter((product) => product.stock > 0)).slice(0, 6);
  const selectedIds = new Set();
  const choiceInputs = [];

  function updateSelection() {
    const selected = choices.filter((product) => selectedIds.has(product.id));
    total.textContent = formatPrice(selected.reduce((sum, product) => sum + product.price, 0));
    addButton.disabled = selected.length !== 3;
    addButton.textContent = selected.length === 3 ? "선택한 3개 담기" : `${selected.length}/3 선택됨`;
  }

  choices.forEach((product) => {
    const label = document.createElement("label");
    label.className = "custom-choice";
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.value = product.id;
    checkbox.setAttribute("aria-label", `${product.name} 세트에 포함`);
    checkbox.addEventListener("change", () => {
      if (checkbox.checked && selectedIds.size >= 3) {
        checkbox.checked = false;
        setMessage(message, "상품은 3개까지 고를 수 있습니다.");
        return;
      }
      if (checkbox.checked) {
        selectedIds.add(product.id);
      } else {
        selectedIds.delete(product.id);
      }
      setMessage(message, "");
      updateSelection();
    });
    const info = document.createElement("span");
    const name = document.createElement("strong");
    name.textContent = product.name;
    const price = document.createElement("small");
    price.textContent = formatPrice(product.price);
    info.append(name, price);
    label.append(checkbox, info);
    list.append(label);
    choiceInputs.push(checkbox);
  });
  updateSelection();

  addButton.addEventListener("click", () => {
    const selected = choices.filter((product) => selectedIds.has(product.id));
    if (selected.length !== 3) {
      setMessage(message, "상품을 3개 골라 주세요.");
      return;
    }
    try {
      addManyToCart(catalog, selected.map((product) => ({ product, quantity: 1 })));
      setMessage(message, "세트 상품을 장바구니에 담았습니다.");
      choiceInputs.forEach((input) => {
        input.checked = false;
      });
      selectedIds.clear();
      updateSelection();
    } catch (error) {
      setMessage(message, error.message);
    }
  });
}

function initializeShop(catalog) {
  const search = document.querySelector("#shop-search");
  const category = document.querySelector("#category-filter");
  const price = document.querySelector("#price-filter");
  const sort = document.querySelector("#sort-filter");
  const grid = document.querySelector("#shop-products");
  const count = document.querySelector("#shop-result-count");
  const message = document.querySelector("#shop-message");
  if (!search || !category || !price || !sort || !grid || !count) {
    return;
  }

  categories.forEach((value) => {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = value;
    category.append(option);
  });

  const params = new URLSearchParams(window.location.search);
  const initialCategory = params.get("category") || "";
  category.value = categories.includes(initialCategory) ? initialCategory : "";
  price.value = params.get("price") || "";
  sort.value = ["popular", "price-low", "price-high", "new"].includes(params.get("sort"))
    ? params.get("sort")
    : "popular";
  search.value = params.get("q") || "";

  function syncUrl() {
    const nextParams = new URLSearchParams();
    if (category.value) nextParams.set("category", category.value);
    if (price.value) nextParams.set("price", price.value);
    if (sort.value !== "popular") nextParams.set("sort", sort.value);
    if (search.value.trim()) nextParams.set("q", search.value.trim());
    const query = nextParams.toString();
    window.history.replaceState({}, "", `${window.location.pathname}${query ? `?${query}` : ""}`);
  }

  function render() {
    let result = filterProducts(catalog, search.value);
    if (category.value) {
      result = result.filter((product) => product.category === category.value);
    }
    if (price.value === "under-10000") {
      result = result.filter((product) => product.price <= 10000);
    } else if (price.value === "10000-20000") {
      result = result.filter((product) => product.price >= 10000 && product.price < 20000);
    } else if (price.value === "over-20000") {
      result = result.filter((product) => product.price >= 20000);
    }
    result = sortProducts(result, sort.value);
    count.textContent = `총 ${result.length}개 상품`;
    renderProductGrid(grid, result, catalog, message);
  }

  [search, category, price, sort].forEach((control) => {
    control.addEventListener("input", () => {
      syncUrl();
      render();
    });
    control.addEventListener("change", () => {
      syncUrl();
      render();
    });
  });
  render();
}

function initializeProduct(catalog) {
  const params = new URLSearchParams(window.location.search);
  const product = catalog.find((item) => item.id === params.get("id"));
  const detail = document.querySelector("#product-detail");
  const message = document.querySelector("#product-message");
  if (!product) {
    if (detail) detail.hidden = true;
    setMessage(message, "상품을 찾을 수 없습니다. 전체 상품에서 다시 골라 주세요.");
    return;
  }

  document.title = `${product.name} | 바람상점`;
  document.querySelector("#product-breadcrumb").textContent = product.name;
  document.querySelector("#product-category").textContent = product.category;
  document.querySelector("#product-name").textContent = product.name;
  document.querySelector("#product-rating").textContent = `★ ${Number(product.rating).toFixed(1)} · 후기 ${product.reviewCount}개`;
  document.querySelector("#product-price").textContent = formatPrice(product.price);
  document.querySelector("#product-description").textContent = product.description;
  document.querySelector("#product-original-price").textContent =
    product.originalPrice > product.price ? formatPrice(product.originalPrice) : "";
  document.querySelector("#product-discount").textContent =
    product.originalPrice > product.price ? `${discountPercent(product)}% 할인` : "";
  document.querySelector("#product-stock").textContent =
    product.stock > 0 ? `재고 ${product.stock}개` : "품절된 상품입니다.";

  const mainImage = document.querySelector("#product-main-image");
  mainImage.replaceChildren(createArtwork(product, "product-card__media product-gallery-main"));
  const thumbnails = document.querySelector("#product-thumbnails");
  const galleryImages = getProductGalleryImages(product);
  thumbnails.hidden = galleryImages.length < 2;
  const thumbnailButtons = galleryImages.map((imagePath, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "product-thumbnail";
    const image = document.createElement("img");
    image.className = "product-thumbnail__image";
    image.src = imagePath;
    image.alt = "";
    image.addEventListener("error", () => image.remove());
    button.append(image);
    button.setAttribute("aria-label", `${product.name} 이미지 ${index + 1} 보기`);
    button.setAttribute("aria-pressed", String(index === 0));
    button.addEventListener("click", () => {
      thumbnailButtons.forEach((thumbnail) => thumbnail.setAttribute("aria-pressed", String(thumbnail === button)));
      mainImage.replaceChildren(
        createArtwork({ ...product, image: imagePath }, "product-card__media product-gallery-main")
      );
    });
    return button;
  });
  thumbnails.replaceChildren(...thumbnailButtons);

  let quantity = 1;
  const quantityOutput = document.querySelector("#product-quantity");
  const maximum = Math.max(1, Math.min(99, product.stock));
  const minusButton = document.querySelector("#quantity-minus");
  const plusButton = document.querySelector("#quantity-plus");
  minusButton.disabled = product.stock <= 0;
  plusButton.disabled = product.stock <= 0;
  const updateQuantity = (next) => {
    quantity = Math.min(maximum, Math.max(1, next));
    quantityOutput.textContent = String(quantity);
  };
  minusButton.addEventListener("click", () => updateQuantity(quantity - 1));
  plusButton.addEventListener("click", () => updateQuantity(quantity + 1));

  const colors = document.querySelector("#product-colors");
  let selectedColor = product.colors[0] || "";
  const colorButtons = product.colors.map((color, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "color-choice";
    button.textContent = color;
    button.setAttribute("aria-pressed", String(index === 0));
    button.addEventListener("click", () => {
      selectedColor = color;
      colorButtons.forEach((choice) => choice.setAttribute("aria-pressed", String(choice === button)));
    });
    return button;
  });
  colors.replaceChildren(...colorButtons);

  const addButton = document.querySelector("#add-to-cart");
  const buyButton = document.querySelector("#buy-now");
  addButton.disabled = product.stock <= 0;
  buyButton.disabled = product.stock <= 0;
  addButton.addEventListener("click", () => {
    try {
      addManyToCart(catalog, [{ product, quantity }]);
      setMessage(message, `${product.name} (${selectedColor})을(를) 장바구니에 담았습니다.`);
    } catch (error) {
      setMessage(message, error.message);
    }
  });
  buyButton.addEventListener("click", () => {
    try {
      addManyToCart(catalog, [{ product, quantity }]);
      window.location.href = "checkout.html";
    } catch (error) {
      setMessage(message, error.message);
    }
  });

  const related = sortProducts(catalog.filter((item) => item.category === product.category && item.id !== product.id)).slice(0, 4);
  renderProductGrid(document.querySelector("#related-products"), related, catalog);
  renderReviews(document.querySelector("#product-review-list"), product);
}

function initializeCart(catalog) {
  const itemsList = document.querySelector("#cart-items");
  const content = document.querySelector("#cart-content");
  const empty = document.querySelector("#cart-empty");
  const selectAll = document.querySelector("#select-all");
  const message = document.querySelector("#cart-message");
  if (!itemsList || !content || !empty) {
    return;
  }

  let selectedIds = new Set();
  let selectionInitialized = false;

  function render() {
    const restored = loadCart(window.localStorage, catalog);
    const cart = restored.cart;
    if (!selectionInitialized) {
      selectedIds = new Set(cart.map((item) => item.productId));
      selectionInitialized = true;
    } else {
      selectedIds = new Set([...selectedIds].filter((id) => cart.some((item) => item.productId === id)));
    }
    setMessage(message, restored.warning || "");
    updateCartBadges(catalog);
    empty.hidden = cart.length > 0;
    content.hidden = cart.length === 0;
    if (cart.length === 0) {
      itemsList.replaceChildren();
      updateTotals([]);
      return;
    }

    itemsList.replaceChildren(...cart.map((item) => {
      const product = catalog.find((entry) => entry.id === item.productId);
      const row = document.createElement("li");
      row.className = "cart-item";
      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.className = "cart-item__check";
      checkbox.checked = selectedIds.has(item.productId);
      checkbox.setAttribute("aria-label", `${product.name} 선택`);
      checkbox.addEventListener("change", () => {
        if (checkbox.checked) selectedIds.add(item.productId);
        else selectedIds.delete(item.productId);
        selectAll.checked = selectedIds.size === cart.length;
      });

      const art = document.createElement("div");
      art.className = "cart-item__art";
      art.setAttribute("role", "img");
      art.setAttribute("aria-label", `${product.name} 이미지`);
      const image = document.createElement("img");
      image.className = "cart-item__image";
      image.src = product.image || "images/placeholder.png";
      image.alt = "";
      image.loading = "lazy";
      image.addEventListener("error", () => image.remove());
      art.append(image);

      const info = document.createElement("div");
      info.className = "cart-item__info";
      const name = document.createElement("a");
      name.href = `product.html?id=${encodeURIComponent(product.id)}`;
      name.textContent = product.name;
      const category = document.createElement("p");
      category.textContent = product.category;
      const controls = document.createElement("div");
      controls.className = "cart-item__controls";
      const quantityControl = document.createElement("div");
      quantityControl.className = "quantity-control";
      const minus = document.createElement("button");
      minus.type = "button";
      minus.textContent = "−";
      minus.setAttribute("aria-label", `${product.name} 수량 줄이기`);
      const output = document.createElement("output");
      output.textContent = String(item.quantity);
      output.setAttribute("aria-label", `${product.name} 수량`);
      const plus = document.createElement("button");
      plus.type = "button";
      plus.textContent = "+";
      plus.setAttribute("aria-label", `${product.name} 수량 늘리기`);
      const changeQuantity = (nextQuantity) => {
        if (!isValidQuantity(nextQuantity) || nextQuantity > product.stock) {
          setMessage(message, `수량은 1개 이상 ${Math.min(product.stock, 99)}개 이하로 입력해 주세요.`);
          return;
        }
        saveCart(window.localStorage, setQuantity(cart, product.id, nextQuantity));
        setMessage(message, "");
        render();
      };
      minus.addEventListener("click", () => changeQuantity(item.quantity - 1));
      plus.addEventListener("click", () => changeQuantity(item.quantity + 1));
      quantityControl.append(minus, output, plus);
      const remove = document.createElement("button");
      remove.type = "button";
      remove.className = "cart-item__remove";
      remove.textContent = "삭제";
      remove.setAttribute("aria-label", `${product.name} 삭제`);
      remove.addEventListener("click", () => {
        saveCart(window.localStorage, removeItem(cart, product.id));
        render();
      });
      controls.append(quantityControl, remove);
      info.append(name, category, controls);

      const linePrice = document.createElement("strong");
      linePrice.className = "cart-item__line-price";
      linePrice.textContent = formatPrice(product.price * item.quantity);
      row.append(checkbox, art, info, linePrice);
      return row;
    }));
    selectAll.checked = selectedIds.size === cart.length;
    updateTotals(cart);
  }

  function updateTotals(cart) {
    const totals = summarize(cart, catalog);
    document.querySelector("#cart-subtotal").textContent = formatPrice(totals.subtotal);
    document.querySelector("#cart-shipping").textContent = formatPrice(totals.shipping);
    document.querySelector("#cart-total").textContent = formatPrice(totals.payable);
    document.querySelector("#shipping-hint").textContent =
      totals.shipping === 0 && totals.subtotal > 0
        ? "3만원 이상 구매로 무료배송이에요."
        : totals.subtotal > 0
          ? `${formatPrice(30000 - totals.subtotal)} 더 담으면 무료배송이에요.`
          : "";
  }

  selectAll.addEventListener("change", () => {
    const cart = currentCart(catalog);
    selectedIds = selectAll.checked
      ? new Set(cart.map((item) => item.productId))
      : new Set();
    render();
  });
  document.querySelector("#delete-selected").addEventListener("click", () => {
    const cart = currentCart(catalog).filter((item) => !selectedIds.has(item.productId));
    saveCart(window.localStorage, cart);
    setMessage(message, "선택한 상품을 삭제했습니다.");
    render();
  });
  document.querySelector("#delete-all").addEventListener("click", () => {
    saveCart(window.localStorage, []);
    selectedIds.clear();
    setMessage(message, "장바구니를 비웠습니다.");
    render();
  });
  render();
}

function initializeCheckout(catalog) {
  const content = document.querySelector("#checkout-content");
  const empty = document.querySelector("#checkout-empty");
  const form = document.querySelector("#checkout-form");
  const message = document.querySelector("#checkout-message");
  const cart = currentCart(catalog);
  content.hidden = cart.length === 0;
  empty.hidden = cart.length > 0;
  if (cart.length === 0) {
    return;
  }

  const totals = summarize(cart, catalog);
  const items = cart.map((item) => {
    const product = catalog.find((entry) => entry.id === item.productId);
    const row = document.createElement("li");
    const name = document.createElement("span");
    name.textContent = `${product.name} × ${item.quantity}`;
    const price = document.createElement("strong");
    price.textContent = formatPrice(product.price * item.quantity);
    row.append(name, price);
    return row;
  });
  document.querySelector("#checkout-items").replaceChildren(...items);
  document.querySelector("#checkout-subtotal").textContent = formatPrice(totals.subtotal);
  document.querySelector("#checkout-shipping").textContent = formatPrice(totals.shipping);
  document.querySelector("#checkout-total").textContent = formatPrice(totals.payable);

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!form.reportValidity()) {
      return;
    }
    // TODO: 결제 연동
    const orderNumber = `BS-${Date.now().toString(36).toUpperCase()}`;
    saveCart(window.localStorage, []);
    updateCartBadges(catalog);
    content.hidden = true;
    document.querySelector("#order-number").textContent = orderNumber;
    document.querySelector("#order-success").hidden = false;
    setMessage(message, "");
  });
}

function initializeAdmin(catalog) {
  const form = document.querySelector("#admin-form");
  const list = document.querySelector("#admin-product-list");
  const message = document.querySelector("#admin-message");
  if (!form || !list) {
    return;
  }
  let currentProducts = catalog;

  function resetForm() {
    form.reset();
    form.elements.namedItem("id").value = "";
    document.querySelector("#admin-form-title").textContent = "상품 등록";
  }

  function renderList() {
    const rows = currentProducts.map((product) => {
      const row = document.createElement("li");
      row.className = "admin-product-row";
      const info = document.createElement("div");
      const image = document.createElement("img");
      image.className = "admin-product-image";
      image.src = product.image || "images/placeholder.png";
      image.alt = "";
      image.loading = "lazy";
      image.addEventListener("error", () => image.remove());
      const text = document.createElement("span");
      const name = document.createElement("strong");
      name.textContent = product.name;
      const price = document.createElement("small");
      price.textContent = `${product.id} · ${formatPrice(product.price)} · 재고 ${product.stock}`;
      text.append(name, price);
      info.append(image, text);

      const actions = document.createElement("div");
      actions.className = "admin-product-actions";
      const edit = document.createElement("button");
      edit.type = "button";
      edit.textContent = "수정";
      edit.setAttribute("aria-label", `${product.name} 수정`);
      edit.addEventListener("click", () => {
        form.elements.namedItem("id").value = product.id;
        form.elements.namedItem("name").value = product.name;
        form.elements.namedItem("price").value = String(product.price);
        form.elements.namedItem("originalPrice").value = String(product.originalPrice);
        form.elements.namedItem("category").value = product.category;
        form.elements.namedItem("tags").value = product.tags.join(", ");
        form.elements.namedItem("description").value = product.description;
        form.elements.namedItem("stock").value = String(product.stock);
        form.elements.namedItem("image").value = product.image || "images/placeholder.png";
        form.elements.namedItem("colors").value = product.colors.join(", ");
        form.elements.namedItem("isBest").checked = product.isBest;
        form.elements.namedItem("isNew").checked = product.isNew;
        document.querySelector("#admin-form-title").textContent = "상품 수정";
        form.scrollIntoView({ behavior: "smooth", block: "start" });
      });
      const remove = document.createElement("button");
      remove.type = "button";
      remove.textContent = "삭제";
      remove.setAttribute("aria-label", `${product.name} 삭제`);
      remove.addEventListener("click", () => {
        currentProducts = currentProducts.filter((item) => item.id !== product.id);
        saveProducts(window.localStorage, currentProducts);
        setMessage(message, `${product.name} 상품을 삭제했습니다.`);
        renderList();
        updateCartBadges(currentProducts);
      });
      actions.append(edit, remove);
      row.append(info, actions);
      return row;
    });
    list.replaceChildren(...rows);
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const price = Number(data.get("price"));
    const originalPrice = Number(data.get("originalPrice"));
    const stock = Number(data.get("stock"));
    if (![price, originalPrice, stock].every(Number.isInteger) || price < 0 || originalPrice < 0 || stock < 0) {
      setMessage(message, "가격과 재고에는 0 이상의 정수를 입력해 주세요.");
      return;
    }
    const existingId = String(data.get("id") || "");
    const previous = currentProducts.find((item) => item.id === existingId);
    const product = {
      id: existingId || `CUS-${Date.now().toString(36).toUpperCase()}`,
      name: String(data.get("name")).trim(),
      price,
      originalPrice,
      category: String(data.get("category")),
      tags: String(data.get("tags")).split(",").map((tag) => tag.trim()).filter(Boolean),
      image: String(data.get("image")).trim() || "images/placeholder.png",
      description: String(data.get("description")).trim(),
      stock,
      isBest: data.has("isBest"),
      isNew: data.has("isNew"),
      rating: previous?.rating ?? 5,
      reviewCount: previous?.reviewCount ?? 0,
      colors: String(data.get("colors")).split(",").map((color) => color.trim()).filter(Boolean),
      images: Array.isArray(previous?.images) ? [...previous.images] : [],
    };
    if (!product.name || !product.description || product.colors.length === 0) {
      setMessage(message, "상품명, 설명, 색상을 입력해 주세요.");
      return;
    }

    currentProducts = previous
      ? currentProducts.map((item) => item.id === existingId ? product : item)
      : [...currentProducts, product];
    saveProducts(window.localStorage, currentProducts);
    setMessage(message, `${product.name} 상품을 저장했습니다.`);
    resetForm();
    renderList();
    updateCartBadges(currentProducts);
  });

  document.querySelector("#admin-reset-form").addEventListener("click", resetForm);
  document.querySelector("#restore-products").addEventListener("click", () => {
    currentProducts = defaultProducts.map((product) => ({
      ...product,
      tags: [...product.tags],
      colors: [...product.colors],
      ...(Array.isArray(product.images) ? { images: [...product.images] } : {}),
    }));
    saveProducts(window.localStorage, currentProducts);
    setMessage(message, "기본 상품 목록으로 복원했습니다.");
    resetForm();
    renderList();
    updateCartBadges(currentProducts);
  });
  renderList();
}

function initializeApp() {
  if (typeof document === "undefined" || !document.body?.dataset?.page) {
    return;
  }
  let catalog;
  try {
    catalog = loadProducts(window.localStorage);
  } catch (error) {
    const message = document.querySelector("[role='status']");
    setMessage(message, `상품 정보를 불러오지 못했습니다: ${error.message}`);
    console.error("상품 정보를 불러오지 못했습니다.", error);
    return;
  }
  updateCartBadges(catalog);

  const page = document.body.dataset.page;
  if (page === "home") initializeHome(catalog);
  if (page === "shop") initializeShop(catalog);
  if (page === "product") initializeProduct(catalog);
  if (page === "cart") initializeCart(catalog);
  if (page === "checkout") initializeCheckout(catalog);
  if (page === "admin") initializeAdmin(catalog);
}

initializeApp();
