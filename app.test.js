import { strict as assert } from "node:assert";
import { test } from "node:test";

const appUrl = new URL("./app.js", import.meta.url);
const delay = (milliseconds) =>
  new Promise((resolve) => setTimeout(resolve, milliseconds));

class Element {
  constructor(tagName) {
    this.tagName = tagName;
    this.children = [];
    this.textContent = "";
    this.value = "";
    this.listeners = {};
  }

  append(...children) {
    this.children.push(...children);
  }

  replaceChildren(...children) {
    this.children = children;
  }

  setAttribute(name, value) {
    this[name] = value;
  }

  set innerHTML(value) {
    throw new Error("innerHTML must not be used");
  }

  before(...children) {
    this.beforeChildren = children;
  }

  addEventListener(type, listener) {
    this.listeners[type] = listener;
  }
}

async function render(fetch) {
  const list = new Element("ul");
  const message = new Element("p");
  const search = new Element("input");
  const reset = new Element("button");
  const errors = [];
  const document = {
    querySelector(selector) {
      return {
        "#products": list,
        "#message": message,
        "#search": search,
        "#reset": reset,
      }[selector];
    },
    createElement(tagName) {
      return new Element(tagName);
    },
  };
  globalThis.document = document;
  globalThis.fetch = fetch;
  globalThis.console = { error: (...args) => errors.push(args) };

  await import(`${appUrl.href}?test=${Date.now()}-${Math.random()}`);
  await delay(10);
  return { list, message, search, reset, errors };
}

function response(data) {
  return async () => ({ ok: true, json: async () => data });
}

test("HTTP 오류에 상태 번호를 표시한다", async () => {
  const { list, message } = await render(async () => ({ ok: false, status: 404 }));
  assert.equal(message.textContent, "상품 데이터를 불러오지 못했습니다. (HTTP 404)");
  assert.equal(list.children.length, 0);
});

test("배열이 아닌 상품 데이터를 안내한다", async () => {
  const { message } = await render(response({ products: [] }));
  assert.equal(message.textContent, "상품 데이터 형식이 올바르지 않습니다.");
});

test("상품이 없거나 유효한 가격의 상품이 없으면 안내한다", async () => {
  for (const data of [[], [null, { price: -1 }, { price: 1.5 }, { price: "100" }]]) {
    const { list, message } = await render(response(data));
    assert.equal(message.textContent, "등록된 상품이 없습니다.");
    assert.equal(list.children.length, 0);
  }
});

test("유효한 가격의 상품만 표시하고 상품명이 있는 버튼을 만든다", async () => {
  const { list, message } = await render(response([
    { id: "P01", name: "머그컵", price: 12000 },
    { id: "other", name: "<상품>", price: 0 },
    { id: "bad", name: "잘못된 상품", price: -10 },
  ]));
  assert.equal(message.textContent, "");
  assert.equal(list.children.length, 2);
  const [first, second] = list.children;
  assert.equal(first.tagName, "li");
  assert.equal(first.children[1].children[1].textContent, "머그컵");
  assert.equal(first.children[1].children[2].textContent, "12,000원");
  assert.equal(first.children[1].children[3].textContent, "머그컵 담기");
  assert.equal(first.children[1].children[3].type, "button");
  assert.equal(second.children[1].children[1].textContent, "<상품>");
  assert.equal(second.children[1].children[2].textContent, "0원");
  assert.equal(second.children[1].children[3].textContent, "<상품> 담기");
});

test("검색어로 원본 목록을 필터링하고 초기화한다", async () => {
  const { list, message, search, reset } = await render(response([
    { id: "P01", name: "머그컵", price: 12000 },
    { id: "P02", name: "에코백", price: 18000 },
  ]));

  search.value = "에코";
  search.listeners.input();
  assert.equal(list.children.length, 1);
  assert.equal(list.children[0].children[1].children[1].textContent, "에코백");

  search.value = "없는상품";
  search.listeners.input();
  assert.equal(list.children.length, 0);
  assert.equal(
    message.textContent,
    "검색 결과가 없습니다. 검색 초기화를 눌러 전체 상품을 보세요."
  );

  reset.listeners.click();
  assert.equal(search.value, "");
  assert.equal(message.textContent, "");
  assert.equal(list.children.length, 2);
});

test("네트워크와 JSON 읽기 오류를 안내하고 기록한다", async () => {
  for (const fetch of [
    async () => { throw new Error("network"); },
    async () => ({ ok: true, json: async () => { throw new Error("invalid JSON"); } }),
  ]) {
    const { message, errors } = await render(fetch);
    assert.equal(message.textContent, "상품 데이터를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.");
    assert.equal(errors.length, 1);
  }
});
