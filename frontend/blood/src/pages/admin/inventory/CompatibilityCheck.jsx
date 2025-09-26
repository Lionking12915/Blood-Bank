import React, { useState } from "react";
import API from "../../../api/axios";
import AdminDashboardLayout from "../../../components/AdminDashboardLayout";

function CompatibilityCheck() {
  const [recipient, setRecipient] = useState("");
  const [result, setResult] = useState(null);

  const checkCompatibility = async () => {
    try {
      const res = await API.get(`inventory/compatibility/${recipient}/`);
      setResult(res.data);
    } catch {
      setResult(null);
    }
  };

  return (
    <AdminDashboardLayout>
      <h2>🩸 Compatibility Check</h2>
      <input
        type="text"
        placeholder="Enter recipient blood group (e.g., A+)"
        value={recipient}
        onChange={(e) => setRecipient(e.target.value)}
      />
      <button onClick={checkCompatibility} style={{ marginLeft: "10px" }}>Check</button>

      {result && (
        <div style={{ marginTop: "20px" }}>
          <h3>Recipient: {result.recipient_group}</h3>
          <h4>Compatible Donor Groups:</h4>
          <ul>
            {result.compatible_donors.map((c, index) => (
              <li key={index}>{c}</li>
            ))}
          </ul>

          <h4>Available Stock:</h4>
          {result.available_stock.length > 0 ? (
            <table border="1" cellPadding="8">
              <thead>
                <tr>
                  <th>Blood Group</th>
                  <th>Quantity</th>
                  <th>Expiry Date</th>
                  <th>Location</th>
                </tr>
              </thead>
              <tbody>
                {result.available_stock.map((s) => (
                  <tr key={s.id}>
                    <td>{s.blood_group}</td>
                    <td>{s.quantity}</td>
                    <td>{s.expiry_date}</td>
                    <td>{s.location}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p>No stock available for compatible groups.</p>
          )}
        </div>
      )}
    </AdminDashboardLayout>
  );
}

export default CompatibilityCheck;
