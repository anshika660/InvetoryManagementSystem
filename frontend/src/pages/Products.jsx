import { useEffect, useState } from "react";
import { api } from "../api.js";
import Modal from "../components/Modal.jsx";
import { useToast } from "../components/Toast.jsx";
import { currency, stockBadge } from "../format.js";

const EMPTY = { sku: "", name: "", description: "", price: "", stock: "" };

export default function Products() {
  const toast = useToast();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function load() {
    setLoading(true);
    try {
      setProducts(await api.listProducts());
    } catch (err) {
      toast(err.message, "error");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  function openCreate() {
    setEditing(null);
    setForm(EMPTY);
    setError("");
    setOpen(true);
  }

  function openEdit(product) {
    setEditing(product);
    setForm({
      sku: product.sku,
      name: product.name,
      description: product.description || "",
      price: product.price,
      stock: product.stock,
    });
    setError("");
    setOpen(true);
  }

  async function submit(event) {
    event.preventDefault();
    setError("");
    setSaving(true);
    try {
      if (editing) {
        await api.updateProduct(editing.id, {
          name: form.name,
          description: form.description || null,
          price: Number(form.price),
          stock: Number(form.stock),
        });
        toast("Product updated");
      } else {
        await api.createProduct({
          sku: form.sku,
          name: form.name,
          description: form.description || null,
          price: Number(form.price),
          stock: Number(form.stock),
        });
        toast("Product created");
      }
      setOpen(false);
      load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function remove(product) {
    if (!window.confirm(`Delete product "${product.name}"?`)) return;
    try {
      await api.deleteProduct(product.id);
      toast("Product deleted");
      load();
    } catch (err) {
      toast(err.message, "error");
    }
  }

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Products</h1>
          <p>Manage your catalog, pricing, and stock levels.</p>
        </div>
        <button className="btn btn-primary" onClick={openCreate}>
          + New Product
        </button>
      </div>

      <div className="card">
        {loading ? (
          <div className="loading">Loading products…</div>
        ) : products.length === 0 ? (
          <div className="empty">
            <div className="icon">▣</div>
            No products yet. Create your first product to get started.
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>SKU</th>
                  <th>Name</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => {
                  const badge = stockBadge(product.stock);
                  return (
                    <tr key={product.id}>
                      <td className="mono">{product.sku}</td>
                      <td>
                        <div>{product.name}</div>
                        {product.description && (
                          <div className="sub">{product.description}</div>
                        )}
                      </td>
                      <td>{currency(product.price)}</td>
                      <td>
                        <span className={`badge ${badge.className}`}>{badge.label}</span>
                      </td>
                      <td>
                        <div className="actions">
                          <button
                            className="btn-icon"
                            onClick={() => openEdit(product)}
                          >
                            Edit
                          </button>
                          <button
                            className="btn-danger-ghost"
                            onClick={() => remove(product)}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {open && (
        <Modal
          title={editing ? "Edit Product" : "New Product"}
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
                type="submit"
                form="product-form"
              >
                {saving ? "Saving…" : "Save"}
              </button>
            </>
          }
        >
          <form id="product-form" className="modal-body" onSubmit={submit}>
            {error && <div className="form-error">{error}</div>}
            <div className="field">
              <label>
                SKU {editing && <span className="hint">(cannot be changed)</span>}
              </label>
              <input
                value={form.sku}
                disabled={!!editing}
                required
                onChange={(e) => setForm({ ...form, sku: e.target.value })}
                placeholder="ABC-001"
              />
            </div>
            <div className="field">
              <label>Name</label>
              <input
                value={form.name}
                required
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Wireless Mouse"
              />
            </div>
            <div className="field">
              <label>Description</label>
              <textarea
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Optional product description"
              />
            </div>
            <div className="grid-2">
              <div className="field">
                <label>Price (USD)</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.price}
                  required
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  placeholder="0.00"
                />
              </div>
              <div className="field">
                <label>Stock</label>
                <input
                  type="number"
                  min="0"
                  step="1"
                  value={form.stock}
                  required
                  onChange={(e) => setForm({ ...form, stock: e.target.value })}
                  placeholder="0"
                />
              </div>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
