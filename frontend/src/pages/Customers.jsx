import { useEffect, useState } from "react";
import { api } from "../api.js";
import Modal from "../components/Modal.jsx";
import { useToast } from "../components/Toast.jsx";

const EMPTY = { name: "", email: "", phone: "", address: "" };

export default function Customers() {
  const toast = useToast();
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function load() {
    setLoading(true);
    try {
      setCustomers(await api.listCustomers());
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

  function openEdit(customer) {
    setEditing(customer);
    setForm({
      name: customer.name,
      email: customer.email,
      phone: customer.phone || "",
      address: customer.address || "",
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
        await api.updateCustomer(editing.id, {
          name: form.name,
          phone: form.phone || null,
          address: form.address || null,
        });
        toast("Customer updated");
      } else {
        await api.createCustomer({
          name: form.name,
          email: form.email,
          phone: form.phone || null,
          address: form.address || null,
        });
        toast("Customer created");
      }
      setOpen(false);
      load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function remove(customer) {
    if (!window.confirm(`Delete customer "${customer.name}"?`)) return;
    try {
      await api.deleteCustomer(customer.id);
      toast("Customer deleted");
      load();
    } catch (err) {
      toast(err.message, "error");
    }
  }

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Customers</h1>
          <p>Keep your customer directory up to date.</p>
        </div>
        <button className="btn btn-primary" onClick={openCreate}>
          + New Customer
        </button>
      </div>

      <div className="card">
        {loading ? (
          <div className="loading">Loading customers…</div>
        ) : customers.length === 0 ? (
          <div className="empty">
            <div className="icon">◍</div>
            No customers yet. Add a customer to start taking orders.
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {customers.map((customer) => (
                  <tr key={customer.id}>
                    <td>
                      <div>{customer.name}</div>
                      {customer.address && <div className="sub">{customer.address}</div>}
                    </td>
                    <td className="mono">{customer.email}</td>
                    <td>{customer.phone || <span className="muted">—</span>}</td>
                    <td>
                      <div className="actions">
                        <button className="btn-icon" onClick={() => openEdit(customer)}>
                          Edit
                        </button>
                        <button
                          className="btn-danger-ghost"
                          onClick={() => remove(customer)}
                        >
                          Delete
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
          title={editing ? "Edit Customer" : "New Customer"}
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
                form="customer-form"
              >
                {saving ? "Saving…" : "Save"}
              </button>
            </>
          }
        >
          <form id="customer-form" className="modal-body" onSubmit={submit}>
            {error && <div className="form-error">{error}</div>}
            <div className="field">
              <label>Name</label>
              <input
                value={form.name}
                required
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Jane Doe"
              />
            </div>
            <div className="field">
              <label>
                Email {editing && <span className="hint">(cannot be changed)</span>}
              </label>
              <input
                type="email"
                value={form.email}
                disabled={!!editing}
                required
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="jane@example.com"
              />
            </div>
            <div className="grid-2">
              <div className="field">
                <label>Phone</label>
                <input
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="+1 555 123 4567"
                />
              </div>
              <div className="field">
                <label>Address</label>
                <input
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  placeholder="City, Country"
                />
              </div>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
