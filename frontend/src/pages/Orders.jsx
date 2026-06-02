import { useEffect, useMemo, useState } from "react";
import { api } from "../api.js";
import Modal from "../components/Modal.jsx";
import { useToast } from "../components/Toast.jsx";
import { currency, dateTime } from "../format.js";

function blankItem() {
  return { product_id: "", quantity: 1 };
}

export default function Orders() {
  const toast = useToast();
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [detail, setDetail] = useState(null);
  const [customerId, setCustomerId] = useState("");
  const [items, setItems] = useState([blankItem()]);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function load() {
    setLoading(true);
    try {
      const [o, p, c] = await Promise.all([
        api.listOrders(),
        api.listProducts(),
        api.listCustomers(),
      ]);
      setOrders(o);
      setProducts(p);
      setCustomers(c);
    } catch (err) {
      toast(err.message, "error");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const productMap = useMemo(
    () => Object.fromEntries(products.map((p) => [String(p.id), p])),
    [products]
  );

  const estimatedTotal = useMemo(() => {
    return items.reduce((sum, item) => {
      const product = productMap[String(item.product_id)];
      if (!product) return sum;
      return sum + Number(product.price) * Number(item.quantity || 0);
    }, 0);
  }, [items, productMap]);

  function openCreate() {
    setCustomerId("");
    setItems([blankItem()]);
    setError("");
    setOpen(true);
  }

  function updateItem(index, patch) {
    setItems((current) =>
      current.map((item, i) => (i === index ? { ...item, ...patch } : item))
    );
  }

  function addItem() {
    setItems((current) => [...current, blankItem()]);
  }

  function removeItem(index) {
    setItems((current) =>
      current.length === 1 ? current : current.filter((_, i) => i !== index)
    );
  }

  async function submit(event) {
    event.preventDefault();
    setError("");

    if (!customerId) {
      setError("Please select a customer.");
      return;
    }
    const cleaned = items
      .filter((item) => item.product_id)
      .map((item) => ({
        product_id: Number(item.product_id),
        quantity: Number(item.quantity),
      }));
    if (cleaned.length === 0) {
      setError("Add at least one product to the order.");
      return;
    }
    if (cleaned.some((item) => item.quantity < 1)) {
      setError("Quantities must be at least 1.");
      return;
    }

    setSaving(true);
    try {
      await api.createOrder({ customer_id: Number(customerId), items: cleaned });
      toast("Order placed successfully");
      setOpen(false);
      load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Orders</h1>
          <p>Place orders and track stock movements automatically.</p>
        </div>
        <button
          className="btn btn-primary"
          onClick={openCreate}
          disabled={products.length === 0 || customers.length === 0}
        >
          + New Order
        </button>
      </div>

      <div className="card">
        {loading ? (
          <div className="loading">Loading orders…</div>
        ) : orders.length === 0 ? (
          <div className="empty">
            <div className="icon">▤</div>
            No orders yet. Place your first order to see it here.
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Customer</th>
                  <th>Items</th>
                  <th>Total</th>
                  <th>Placed</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.id}>
                    <td className="mono">#{String(order.id).padStart(4, "0")}</td>
                    <td>{order.customer.name}</td>
                    <td>
                      {order.items.reduce((sum, item) => sum + item.quantity, 0)} units
                    </td>
                    <td>{currency(order.total_amount)}</td>
                    <td className="sub">{dateTime(order.created_at)}</td>
                    <td>
                      <div className="actions">
                        <button className="btn-icon" onClick={() => setDetail(order)}>
                          View
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {open && (
        <Modal
          title="New Order"
          wide
          onClose={() => setOpen(false)}
          footer={
            <>
              <button className="btn btn-ghost" onClick={() => setOpen(false)}>
                Cancel
              </button>
              <button
                className="btn btn-primary"
                onClick={submit}
                disabled={saving}
                form="order-form"
              >
                {saving ? "Placing…" : "Place Order"}
              </button>
            </>
          }
        >
          <form id="order-form" className="modal-body" onSubmit={submit}>
            {error && <div className="form-error">{error}</div>}
            <div className="field">
              <label>Customer</label>
              <select
                value={customerId}
                onChange={(e) => setCustomerId(e.target.value)}
                required
              >
                <option value="">Select a customer…</option>
                {customers.map((customer) => (
                  <option key={customer.id} value={customer.id}>
                    {customer.name} — {customer.email}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label>Items</label>
              {items.map((item, index) => {
                const product = productMap[String(item.product_id)];
                return (
                  <div className="line-item" key={index}>
                    <select
                      value={item.product_id}
                      onChange={(e) =>
                        updateItem(index, { product_id: e.target.value })
                      }
                    >
                      <option value="">Select a product…</option>
                      {products.map((p) => (
                        <option key={p.id} value={p.id} disabled={p.stock <= 0}>
                          {p.name} — {currency(p.price)}{" "}
                          {p.stock <= 0 ? "(out of stock)" : `(${p.stock} in stock)`}
                        </option>
                      ))}
                    </select>
                    <input
                      type="number"
                      min="1"
                      max={product ? product.stock : undefined}
                      value={item.quantity}
                      onChange={(e) =>
                        updateItem(index, { quantity: e.target.value })
                      }
                    />
                    <button
                      type="button"
                      className="btn-icon"
                      onClick={() => removeItem(index)}
                      aria-label="Remove item"
                    >
                      ✕
                    </button>
                  </div>
                );
              })}
              <button type="button" className="btn btn-ghost btn-sm" onClick={addItem}>
                + Add item
              </button>
            </div>

            <div className="order-summary">
              <span>Estimated total</span>
              <span>{currency(estimatedTotal)}</span>
            </div>
          </form>
        </Modal>
      )}

      {detail && (
        <Modal
          title={`Order #${String(detail.id).padStart(4, "0")}`}
          onClose={() => setDetail(null)}
          footer={
            <button className="btn btn-ghost" onClick={() => setDetail(null)}>
              Close
            </button>
          }
        >
          <div className="modal-body">
            <ul className="detail-list">
              <li>
                <span className="muted">Customer</span>
                <span>{detail.customer.name}</span>
              </li>
              <li>
                <span className="muted">Email</span>
                <span className="mono">{detail.customer.email}</span>
              </li>
              <li>
                <span className="muted">Status</span>
                <span className="badge info">{detail.status}</span>
              </li>
              <li>
                <span className="muted">Placed</span>
                <span>{dateTime(detail.created_at)}</span>
              </li>
            </ul>

            <div className="table-wrap" style={{ marginTop: 18 }}>
              <table>
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Qty</th>
                    <th>Unit</th>
                    <th>Subtotal</th>
                  </tr>
                </thead>
                <tbody>
                  {detail.items.map((item) => (
                    <tr key={item.id}>
                      <td>{item.product.name}</td>
                      <td>{item.quantity}</td>
                      <td>{currency(item.unit_price)}</td>
                      <td>{currency(Number(item.unit_price) * item.quantity)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="order-summary">
              <span>Total</span>
              <span>{currency(detail.total_amount)}</span>
            </div>
          </div>
        </Modal>
      )}
    </>
  );
}
