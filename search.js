export function normalizeQuery(text) {
  return typeof text === "string" ? text.trim().toLowerCase() : "";
}

export function filterProducts(products, text) {
  const query = normalizeQuery(text);

  if (query === "") {
    return products.slice();
  }

  return products.filter((product) => {
    if (product === null || typeof product !== "object") {
      return false;
    }

    return typeof product.name === "string"
      && product.name.toLowerCase().includes(query);
  });
}
