import test from "node:test";
import assert from "node:assert/strict";
import { products } from "../products.js";
import { loadProducts, PRODUCT_STORAGE_KEY, saveProducts } from "../product-storage.js";

function fakeStorage(initial = {}) {
  const values = new Map(Object.entries(initial));
  return {
    getItem(key) {
      return values.has(key) ? values.get(key) : null;
    },
    setItem(key, value) {
      values.set(key, String(value));
    },
  };
}

test("관리자 저장값이 없으면 기본 상품 복사본을 불러온다", () => {
  const loaded = loadProducts(fakeStorage());
  assert.equal(loaded.length, 24);
  assert.notEqual(loaded, products);
  assert.notEqual(loaded[0].tags, products[0].tags);
});

test("관리자 상품을 브라우저 저장소에 저장하고 다시 읽는다", () => {
  const storage = fakeStorage();
  const custom = [{ ...products[0], id: "CUSTOM-1", tags: ["새 상품"], colors: ["크림"] }];
  saveProducts(storage, custom);
  assert.deepEqual(loadProducts(storage), custom);
  assert.equal(PRODUCT_STORAGE_KEY, "baram_products");
});

test("기존 기본 상품의 이모지와 placeholder 경로를 실제 이미지로 갱신한다", () => {
  const legacyProducts = [
    { ...products[0], image: "images/placeholder.png", emoji: "✏️" },
    { ...products.find((product) => product.id === "ST008"), image: "images/under-bookmark-3.jpg" },
    { ...products.find((product) => product.id === "ST012"), image: "images/gift-dakku.jpg" },
  ];
  const storage = fakeStorage({ [PRODUCT_STORAGE_KEY]: JSON.stringify(legacyProducts) });
  const loaded = loadProducts(storage);

  assert.equal(loaded[0].image, products[0].image);
  assert.equal(loaded[1].image, "images/gift-couple-2.jpg");
  assert.equal(loaded[2].image, "images/under-bookmark-3.jpg");
  assert.equal("emoji" in loaded[0], false);
  assert.equal(JSON.parse(storage.getItem(PRODUCT_STORAGE_KEY))[0].image, products[0].image);
});

test("깨진 관리자 상품 JSON은 오류로 알린다", () => {
  const storage = fakeStorage({ [PRODUCT_STORAGE_KEY]: "{" });
  assert.throws(() => loadProducts(storage), SyntaxError);
});

test("상품 목록이 배열이 아니면 저장하지 않는다", () => {
  assert.throws(() => saveProducts(fakeStorage(), {}), TypeError);
});
