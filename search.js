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

    const searchableText = [
      product.name,
      ...(Array.isArray(product.tags) ? product.tags : []),
    ]
      .filter((value) => typeof value === "string")
      .join(" ")
      .toLowerCase();

    return searchableText.includes(query);
  });
}
