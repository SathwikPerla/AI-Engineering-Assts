/** Deterministic store logic. */
import { products } from "./data.js";

const normalise = (text) => text.trim().toLowerCase().replace(/\s+/g, " ");
const describe = (product) => ({ ...product, inStock: product.stock > 0 });
const CATEGORY_ALIASES = { laptops: "laptop", accessory: "accessories" };

/** Exact name match first, otherwise every product whose name contains the text. */
export function searchProduct(productName) {
  const wanted = normalise(productName);
  const exact = products.filter((p) => normalise(p.name) === wanted);
  const matches = exact.length ? exact : products.filter((p) => wanted && normalise(p.name).includes(wanted));
  return { found: matches.length > 0, currency: "INR", products: matches.map(describe) };
}

/** maxPrice and minRamGB are inclusive. Out-of-stock items are returned and flagged. */
export function filterProducts({ category, maxPrice, minRamGB }) {
  const name = normalise(category);
  const wanted = CATEGORY_ALIASES[name] ?? name;
  const matches = products.filter(
    (p) =>
      p.category === wanted &&
      (maxPrice === undefined || p.price <= maxPrice) &&
      // Products without a RAM field never satisfy a RAM requirement.
      (minRamGB === undefined || parseInt(p.ram ?? "0", 10) >= minRamGB),
  );
  return { currency: "INR", count: matches.length, products: matches.map(describe) };
}

export function checkStock(productName) {
  const { found, products: matches } = searchProduct(productName);
  return { found, products: matches.map(({ name, stock, inStock }) => ({ name, stock, inStock })) };
}

/** Combined price of several products, checked against stock and an optional budget. */
export function calculateBundle(items, budget) {
  const lines = [];
  const problems = [];
  for (const { productName, quantity } of items) {
    const { products: matches } = searchProduct(productName);
    if (matches.length !== 1) {
      problems.push(`${productName}: ${matches.length ? "name matches several products" : "not found"}`);
      continue;
    }
    const [product] = matches;
    if (product.stock < quantity) problems.push(`${product.name}: only ${product.stock} in stock`);
    lines.push({ name: product.name, quantity, unitPrice: product.price, subtotal: product.price * quantity });
  }
  const total = lines.reduce((sum, line) => sum + line.subtotal, 0);
  const complete = lines.length === items.length;
  return {
    currency: "INR",
    lines,
    total,
    problems,
    purchasable: problems.length === 0,
    ...(budget !== undefined && { budget, withinBudget: complete && total <= budget }),
  };
}
