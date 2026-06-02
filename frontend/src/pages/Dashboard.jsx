import { useEffect, useState } from "react";
import { api } from "../api.js";
import { useToast } from "../components/Toast.jsx";
import { currency, dateTime, stockBadge } from "../format.js";

export default function Dashboard() {
  const toast = useToast();
  const [data, setData] = useState({ products: [], customers: [], orders: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [products, customers, orders] = await Promise.all([
          api.listProducts(),
          api.listCustomers(),
          api.listOrders(),
        ]);
        setData({ products, customers, orders });
      } catch (err) {
        toast(err.message, "error");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) {
    return <div className="loading">Loading dashboard…</div>;
  }

  const { products, customers, orders } = data;
  const revenue = orders.reduce((sum, order) => sum + Number(order.total_amount), 0);
  const lowStock = products.filter((p) => p.stock > 0 && p.stock <= 10);
  const outOfStock = products.filter((p) => p.stock <= 0);
  const recentOrders = orders.slice(0, 5);

  const stats = [
    { label: "Products", value: products.length },
    { label: "Customers", value: customers.length },
    { label: "Orders", value: orders.length },
    { label: "Revenue", value: currency(revenue) },
  ];

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Dashboard</h1>
          <p>An overview of your inventory and order activity.</p>
        </div>
      </div>

      <div className="stats-grid">
        {stats.map((stat) => (
          <div className="stat-card" key={stat.label}>
            <div className="label">{stat.label}</div>
            <div className="value">{stat.value}</div>
          </div>
        ))}
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="modal-head">
            <h2 style={{ fontSize: 16 }}>Recent Orders</h2>
          </div>
          {recentOrders.length === 0 ? (
            <div className="empty">No orders yet.</div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Order</th>
                    <th>Customer</th>
                    <th>Total</th>
                    <th>Placed</th>
                  </tr>
                </thead>
                <tbody>
                  {recentOrders.map((order) => (
                    <tr key={order.id}>
                      <td className="mono">#{String(order.id).padStart(4, "0")}</td>
                      <td>{order.customer.name}</td>
                      <td>{currency(order.total_amount)}</td>
                      <td className="sub">{dateTime(order.created_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="card">
          <div className="modal-head">
            <h2 style={{ fontSize: 16 }}>Stock Alerts</h2>
          </div>
          {lowStock.length === 0 && outOfStock.length === 0 ? (
            <div className="empty">All products are well stocked.</div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>SKU</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {[...outOfStock, ...lowStock].map((product) => {
                    const badge = stockBadge(product.stock);
                    return (
                      <tr key={product.id}>
                        <td>{product.name}</td>
                        <td className="mono">{product.sku}</td>
                        <td>
                          <span className={`badge ${badge.className}`}>
                            {badge.label}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
