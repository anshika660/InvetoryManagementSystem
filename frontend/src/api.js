const BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

async function request(path, options = {}) {
  const response = await fetch(`${BASE_URL}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });

  if (response.status === 204) {
    return null;
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const message =
      (data && (Array.isArray(data.detail) ? data.detail[0]?.msg : data.detail)) ||
      "Request failed";
    throw new Error(message);
  }

  return data;
}

export const api = {
  listProducts: () => request("/api/products"),
  createProduct: (body) =>
    request("/api/products", { method: "POST", body: JSON.stringify(body) }),
  updateProduct: (id, body) =>
    request(`/api/products/${id}`, { method: "PATCH", body: JSON.stringify(body) }),
  deleteProduct: (id) => request(`/api/products/${id}`, { method: "DELETE" }),

  listCustomers: () => request("/api/customers"),
  createCustomer: (body) =>
    request("/api/customers", { method: "POST", body: JSON.stringify(body) }),
  updateCustomer: (id, body) =>
    request(`/api/customers/${id}`, { method: "PATCH", body: JSON.stringify(body) }),
  deleteCustomer: (id) => request(`/api/customers/${id}`, { method: "DELETE" }),

  listOrders: () => request("/api/orders"),
  createOrder: (body) =>
    request("/api/orders", { method: "POST", body: JSON.stringify(body) }),
};
