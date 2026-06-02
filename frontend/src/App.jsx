import { useState } from "react";
import { NavLink, Navigate, Route, Routes } from "react-router-dom";
import { ToastProvider } from "./components/Toast.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Products from "./pages/Products.jsx";
import Customers from "./pages/Customers.jsx";
import Orders from "./pages/Orders.jsx";

const NAV = [
  { to: "/dashboard", label: "Dashboard", icon: "▦" },
  { to: "/products", label: "Products", icon: "▣" },
  { to: "/customers", label: "Customers", icon: "◍" },
  { to: "/orders", label: "Orders", icon: "▤" },
];

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const close = () => setMenuOpen(false);

  return (
    <ToastProvider>
      <div className="app-shell">
        <aside className={`sidebar ${menuOpen ? "open" : ""}`}>
          <div className="brand">
            <span className="brand-mark">◆</span>
            <span>StockFlow</span>
          </div>
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
              onClick={close}
            >
              <span>{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </aside>

        {menuOpen && <div className="scrim" onClick={close} />}

        <div className="main">
          <div className="topbar">
            <button className="menu-toggle" onClick={() => setMenuOpen(true)}>
              ☰
            </button>
            <div className="brand">
              <span className="brand-mark">◆</span>
              <span>StockFlow</span>
            </div>
            <span />
          </div>

          <main className="content">
            <Routes>
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/products" element={<Products />} />
              <Route path="/customers" element={<Customers />} />
              <Route path="/orders" element={<Orders />} />
              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Routes>
          </main>
        </div>
      </div>
    </ToastProvider>
  );
}
