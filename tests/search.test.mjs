import { test } from "node:test";
import assert from "node:assert/strict";
import { filterProducts } from "../search.js";

const products = [
  { id: "P01", name: "머그컵", price: 12000 },
  { id: "P02", name: "에코백", price: 18000 },
  { id: "P03", name: "노트", price: 5000 },
];

test("공백만 입력하면 전체 상품", () => {
  assert.equal(filterProducts(products, "   ").length, 3);
});

test("앞뒤 공백이 있어도 일치하는 상품을 찾음", () => {
  const result = filterProducts(products, " 머그 ");
  assert.equal(result.length, 1);
  assert.equal(result[0].id, "P01");
});

test("일치하는 상품이 없으면 빈 배열", () => {
  assert.deepEqual(filterProducts(products, "우산"), []);
});

test("검색 후에도 원본은 그대로라 검색어를 지우면 전체 복원", () => {
  const filtered = filterProducts(products, "머그");
  const restored = filterProducts(products, "");

  assert.equal(filtered.length, 1);
  assert.equal(filtered[0].id, "P01");
  assert.equal(restored.length, 3);
  assert.equal(products.length, 3);
});
// tests/cart.test.mjs : 장바구니와 가격 계산 테스트  
import test from 'node:test';  
import assert from 'node:assert/strict';  
import { addItem, setQuantity, removeItem } from '../cart.js';

test('같은 상품을 다시 담으면 수량이 더해짐', () => {  
  let cart = addItem([], 'P01', 1);  
  cart = addItem(cart, 'P01', 1);  
  assert.deepEqual(cart, [{ productId: 'P01', quantity: 2 }]);  
});

test('잘못된 수량 변경은 기존 장바구니를 바꾸지 않음', () => {  
  const cart = [{ productId: 'P01', quantity: 2 }];  
  assert.throws(() => setQuantity(cart, 'P01', -1), RangeError);   // 거절되어야 함  
  assert.deepEqual(cart, [{ productId: 'P01', quantity: 2 }]);     // 원래 그대로  

