import React from "react";
import { Link } from "react-router-dom";

function AdminDashboardLayout({ children }) {
  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      {/* Sidebar */}
      <aside
        style={{
          width: "220px",
          background: "#1e293b",
          color: "#fff",
          padding: "20px",
        }}
      >
        <h3 style={{ marginBottom: "20px" }}>🩸 Admin Panel</h3>
        <nav style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          <Link to="/admin/inventory" style={{ color: "white" }}>📦 Inventory</Link>
          <Link to="/admin/inventory/transfer" style={{ color: "white" }}>🔄 Stock Transfer</Link>
          <Link to="/admin/inventory/expiry" style={{ color: "white" }}>⏳ Expiry Alerts</Link>
          <Link to="/admin/inventory/low-stock" style={{ color: "white" }}>⚠️ Low Stock Alerts</Link>
          <Link to="/admin/inventory/compatibility" style={{ color: "white" }}>🩸 Compatibility Check</Link>
        </nav>
      </aside>

      {/* Main Content */}
      <main style={{ flex: 1, padding: "20px", background: "#01080fff" }}>
        {children}
      </main>
    </div>
  );
}

export default AdminDashboardLayout;
