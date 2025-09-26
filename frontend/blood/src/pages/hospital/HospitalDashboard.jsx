import React from "react";
import { Link } from "react-router-dom";

function HospitalDashboardLayout({ children }) {
  return (
    <div>
      <nav style={{ padding: "10px", background: "#f4f4f4" }}>
        <Link to="/hospital/supply" style={{ marginRight: "15px" }}>🩸 Blood Supply</Link>
        <Link to="/hospital/emergency" style={{ marginRight: "15px" }}>🚨 Emergency Requests</Link>
        <Link to="/hospital/patients">👩‍⚕️ Patient Records</Link>
        <Link to="/hospital/fulfillment" style={{ marginLeft: "15px" }}>📦 Fulfill Requests</Link>
        <Link to="/hospital/inventory" style={{ marginLeft: "15px" }}>🧾 Inventory</Link>
        <Link to="/hospital/requests/dashboard" style={{ marginLeft: "15px" }}>📋 Requests</Link>
      </nav>
      <div style={{ padding: "20px" }}>{children}</div>
    </div>
  );
}

export default HospitalDashboardLayout;
