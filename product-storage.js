import { products } from "./products.js";

export const PRODUCT_STORAGE_KEY = "baram_products";

function copyProducts(items) {
  return items.map((item) => ({
    ...item,
    tags: [...item.tags],
    colors: [...item.colors],
    ...(Array.isArray(item.images) ? { images: [...item.images] } : {}),
  }));
}

export function loadProducts(storage, defaults = products) {
  const saved = storage.getItem(PRODUCT_STORAGE_KEY);
  if (saved === null) {
    return copyProducts(defaults);
  }

  const parsed = JSON.parse(saved);
  if (!Array.isArray(parsed)) {
    throw new TypeError("저장된 상품 목록 형식이 올바르지 않습니다.");
  }

  const defaultImages = new Map(defaults.map((product) => [product.id, product.image]));
  const previousDefaultImages = new Map([
    ["ST008", "images/under-bookmark-3.jpg"],
    ["ST012", "images/gift-dakku.jpg"],
    ["ST022", "images/gift-friend-birthday.jpg"],
  ]);
  const migrated = parsed.map((item) => {
    const product = { ...item };
    const hadEmoji = "emoji" in product;
    delete product.emoji;
    const previousDefaultImage = previousDefaultImages.get(product.id);
    const image =
      hadEmoji ||
      !product.image ||
      product.image === "images/placeholder.png" ||
      product.image === previousDefaultImage
        ? defaultImages.get(product.id) || product.image
        : product.image;
    return { ...product, ...(image ? { image } : {}) };
  });
  const serialized = JSON.stringify(migrated);
  if (serialized !== saved) {
    storage.setItem(PRODUCT_STORAGE_KEY, serialized);
  }
  return migrated;
}

export function saveProducts(storage, items) {
  if (!Array.isArray(items)) {
    throw new TypeError("상품 목록은 배열이어야 합니다.");
  }

  storage.setItem(PRODUCT_STORAGE_KEY, JSON.stringify(items));
}
