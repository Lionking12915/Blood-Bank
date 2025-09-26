import React, { useEffect, useState } from "react";
import API from "../../api/axios";
import HospitalDashboardLayout from "./HospitalDashboard";

function EmergencyFulfillment() {
  const [requests, setRequests] = useState([]);

  const fetchRequests = async () => {
    try {
      const res = await API.get("hospitals/emergency/fulfill/");
      setRequests(res.data);
    } catch {
      setRequests([]);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const handleSendUnits = async (id) => {
    if (!window.confirm("Are you sure you want to send the requested units?")) return;
    try {
      await API.post(`hospitals/emergency/${id}/fulfill/`);
      alert("✅ Units sent successfully!");
      fetchRequests();
    } catch (err) {
      alert("❌ Error sending units: " + (err.response?.data?.error || "Try again"));
    }
  };

  return (
    <HospitalDashboardLayout>
      <h2>📦 Fulfill Emergency Requests</h2>
      {requests.length === 0 ? (
        <p>No approved requests to fulfill.</p>
      ) : (
        <table border="1" cellPadding="10" style={{ width: "100%" }}>
          <thead>
            <tr>
              <th>From Hospital</th>
              <th>Blood Group</th>
              <th>Units Requested</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {requests.map((r) => (
              <tr key={r.id}>
                <td>{r.from_hospital_name}</td>
                <td>{r.blood_group}</td>
                <td>{r.units_requested}</td>
                <td>{r.status}</td>
                <td>
                  {r.status === "approved" ? (
                    <button onClick={() => handleSendUnits(r.id)}>🚚 Send Units</button>
                  ) : (
                    "—"
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </HospitalDashboardLayout>
  );
}

export default EmergencyFulfillment;
