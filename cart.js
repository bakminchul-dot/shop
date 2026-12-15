export const MIN_QTY = 1;
export const MAX_QTY = 99;
export const FREE_SHIPPING_MIN = 30000;
export const SHIPPING_FEE = 3000;

export function isValidQuantity(qty) {
  return Number.isInteger(qty) && qty >= MIN_QTY && qty <= MAX_QTY;
}

function quantityError(qty) {
  return new RangeError(`허용되지 않는 수량: ${qty}`);
}

export function addItem(cart, productId, qty = 1) {
  if (!isValidQuantity(qty)) {
    throw quantityError(qty);
  }

  const existing = cart.find((item) => item.productId === productId);
  const existingQuantity = existing ? existing.quantity : 0;
  const nextQuantity = existingQuantity + qty;

  if (!isValidQuantity(qty) || !isValidQuantity(nextQuantity)) {
    throw quantityError(nextQuantity);
  }

  if (existing) {
    return cart.map((item) =>
      item.productId === productId
        ? { productId: item.productId, quantity: nextQuantity }
        : { productId: item.productId, quantity: item.quantity }
    );
  }

  return [
    ...cart.map((item) => ({
      productId: item.productId,
      quantity: item.quantity,
    })),
    { productId, quantity: qty },
  ];
}

export function setQuantity(cart, productId, qty) {
  if (!isValidQuantity(qty)) {
    throw quantityError(qty);
  }

  return cart.map((item) =>
    item.productId === productId
      ? { productId: item.productId, quantity: qty }
      : { productId: item.productId, quantity: item.quantity }
  );
}

export function removeItem(cart, productId) {
  return cart
    .filter((item) => item.productId !== productId)
    .map((item) => ({
      productId: item.productId,
      quantity: item.quantity,
    }));
}

export function toLines(cart, products) {
  return cart.map((item) => {
    const product = products.find(
      (candidate) => candidate.id === item.productId
    );

    if (!product) {
      throw new Error(`상품을 찾을 수 없습니다: ${item.productId}`);
    }

    return {
      productId: item.productId,
      name: product.name,
      price: product.price,
      qty: item.quantity,
    };
  });
}

export function total(lines) {
  return lines.reduce((sum, line) => {
    if (!isValidQuantity(line.qty)) {
      throw quantityError(line.qty);
    }

    return sum + line.price * line.qty;
  }, 0);
}

export function shippingFee(subtotal) {
  if (subtotal === 0) {
    return 0;
  }

  return subtotal >= FREE_SHIPPING_MIN ? 0 : SHIPPING_FEE;
}

export function summarize(cart, products) {
  const lines = toLines(cart, products);
  const subtotal = total(lines);
  const discount = 0;
  const shipping = shippingFee(subtotal);

  return {
    subtotal,
    discount,
    shipping,
    payable: subtotal - discount + shipping,
  };
}
