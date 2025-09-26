import React, { useEffect, useState } from "react";
import API from "../../../api/axios";
import AdminDashboardLayout from "../../../components/AdminDashboardLayout";

function LowStockAlerts() {
  const [alerts, setAlerts] = useState([]);

  useEffect(() => {
    API.get("inventory/lowstock/").then((res) => setAlerts(res.data)).catch(() => setAlerts([]));
  }, []);

  return (
    <AdminDashboardLayout>
      <h2>⚠️ Low Stock Alerts</h2>
      {alerts.length > 0 ? (
        <ul>
          {alerts.map((a) => (
            <li key={a.id}>
              {a.blood_group} – {a.quantity} units (Location: {a.location})
            </li>
          ))}
        </ul>
      ) : (
        <p>All stocks are sufficient.</p>
      )}
    </AdminDashboardLayout>
  );
}

export default LowStockAlerts;
