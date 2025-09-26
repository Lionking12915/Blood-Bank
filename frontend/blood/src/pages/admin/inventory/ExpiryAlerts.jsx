import React, { useEffect, useState } from "react";
import API from "../../../api/axios";
import AdminDashboardLayout from "../../../components/AdminDashboardLayout";

function ExpiryAlerts() {
  const [stocks, setStocks] = useState([]);

  useEffect(() => {
    API.get("inventory/expiry/").then((res) => setStocks(res.data)).catch(() => setStocks([]));
  }, []);

  return (
    <AdminDashboardLayout>
      <h2>⏳ Expiry Alerts</h2>
      {stocks.length > 0 ? (
        <ul>
          {stocks.map((s) => (
            <li key={s.id}>
              {s.blood_group} – {s.quantity} units (Expires: {s.expiry_date})
            </li>
          ))}
        </ul>
      ) : (
        <p>No soon-to-expire stocks.</p>
      )}
    </AdminDashboardLayout>
  );
}

export default ExpiryAlerts;
