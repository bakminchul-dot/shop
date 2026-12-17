import { strict as assert } from "node:assert";
import { existsSync } from "node:fs";
import { test } from "node:test";
import { discountPercent, getProductGalleryImages, sortProducts } from "./app.js";
import { categories, products } from "./products.js";

test("기본 상품은 24개이며 필요한 정보를 모두 가진다", () => {
  assert.equal(products.length, 24);
  for (const product of products) {
    assert.equal(typeof product.id, "string");
    assert.equal(typeof product.name, "string");
    assert.equal(Number.isInteger(product.price), true);
    assert.equal(Number.isInteger(product.originalPrice), true);
    assert.equal(categories.includes(product.category), true);
    assert.equal(Array.isArray(product.tags), true);
    assert.match(product.image, /^images\/.+\.(png|jpe?g|webp)$/i);
    assert.equal(existsSync(new URL(product.image, import.meta.url)), true);
    assert.equal(typeof product.description, "string");
    assert.equal(Number.isInteger(product.stock), true);
    assert.equal(typeof product.isBest, "boolean");
    assert.equal(typeof product.isNew, "boolean");
    assert.equal(typeof product.rating, "number");
    assert.equal(Number.isInteger(product.reviewCount), true);
    assert.equal(Array.isArray(product.colors), true);
  }
});

test("기본 상품이 여섯 카테고리에 모두 들어 있다", () => {
  for (const category of categories) {
    assert.equal(products.some((product) => product.category === category), true);
  }
});

test("상세 갤러리는 중복 경로를 한 번만 보여 준다", () => {
  assert.deepEqual(
    getProductGalleryImages({
      image: "images/sharp-cloud.jpg",
      images: ["images/sharp-cloud.jpg", "images/sharp-cloud-side.jpg"],
    }),
    ["images/sharp-cloud.jpg", "images/sharp-cloud-side.jpg"]
  );
  assert.deepEqual(getProductGalleryImages(products[0]), [products[0].image]);
});

test("기본 상품은 대표 이미지만 상세 갤러리에 사용한다", () => {
  for (const product of products) {
    assert.deepEqual(getProductGalleryImages(product), [product.image]);
  }
});

test("할인율은 원가가 판매가보다 클 때 계산한다", () => {
  assert.equal(discountPercent({ price: 800, originalPrice: 1000 }), 20);
  assert.equal(discountPercent({ price: 1000, originalPrice: 1000 }), 0);
});

test("가격 오름차순과 내림차순으로 정렬한다", () => {
  const items = [{ price: 30 }, { price: 10 }, { price: 20 }];
  assert.deepEqual(sortProducts(items, "price-low").map((item) => item.price), [10, 20, 30]);
  assert.deepEqual(sortProducts(items, "price-high").map((item) => item.price), [30, 20, 10]);
});

test("인기순은 베스트 상품을 먼저, 신상품순은 신상품을 먼저 둔다", () => {
  const items = [
    { isBest: false, isNew: false, rating: 5, reviewCount: 20 },
    { isBest: true, isNew: false, rating: 4, reviewCount: 2 },
    { isBest: false, isNew: true, rating: 3, reviewCount: 1 },
  ];
  assert.equal(sortProducts(items, "popular")[0].isBest, true);
  assert.equal(sortProducts(items, "new")[0].isNew, true);
  assert.equal(items[0].isBest, false);
});
