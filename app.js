const productList = document.querySelector("#products");
let message = document.querySelector("#message");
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

  const card = document.createElement("article");
  card.className = "product-card";

  const image = document.createElement("div");
  image.className = "product-image";

  const number = document.createElement("span");
  number.className = "product-number";
  number.textContent = product.id ?? "";

  const icon = document.createElement("span");
  icon.className = "product-icon";
  icon.textContent = "✳";
  icon.setAttribute("aria-hidden", "true");

  image.append(number, icon);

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

  detail.append(category, name, price, button);
  card.append(image, detail);
  item.append(card);
  return item;
}

async function loadProducts() {
  setMessage("");
  productList.replaceChildren();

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

    productList.replaceChildren(...validProducts.map(createProductCard));
  } catch (error) {
    console.error("상품 데이터를 불러오는 중 오류가 발생했습니다.", error);
    setMessage("상품 데이터를 불러오지 못했습니다.");
  }
}

loadProducts();
