export function currency(value) {
  const amount = Number(value || 0);
  return amount.toLocaleString("en-US", { style: "currency", currency: "USD" });
}

export function dateTime(value) {
  if (!value) return "—";
  return new Date(value).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function stockBadge(stock) {
  if (stock <= 0) return { className: "out", label: "Out of stock" };
  if (stock <= 10) return { className: "low", label: `${stock} left` };
  return { className: "ok", label: `${stock} in stock` };
}
