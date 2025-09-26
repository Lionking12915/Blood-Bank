import React, { useEffect, useState } from "react";
import API from "../../api/axios";

function EmergencyRequestsAdmin() {
  const [requests, setRequests] = useState([]);

  const fetchRequests = async () => {
    try {
      const res = await API.get("hospitals/emergency/list/"); 
      setRequests(res.data);
    } catch {
      setRequests([]);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const handleApprove = async (id) => {
    try {
      await API.patch(`hospitals/emergency/${id}/approve/`);
      fetchRequests();
    } catch {
      alert("❌ Error approving request");
    }
  };

  const handleReject = async (id) => {
    try {
      await API.patch(`hospitals/emergency/${id}/reject/`);
      fetchRequests();
    } catch {
      alert("❌ Error rejecting request");
    }
  };

  const handleRemove = async (id) => {
    if (!window.confirm("⚠️ Are you sure you want to remove this request?")) return;
    try {
     
      await API.delete(`hospitals/emergency/${id}/admin-delete/`);
      fetchRequests();
    } catch {
      alert("❌ Error removing request");
    }
  };

  return (
    <div style={{ padding: "20px" }}>
      <h2>🚨 Emergency Requests (Admin Panel)</h2>

      <table border="1" cellPadding="10" style={{ width: "100%" }}>
        <thead>
          <tr>
            <th>ID</th>
            <th>From Hospital</th>
            <th>To Hospital</th>
            <th>Blood Group</th>
            <th>Units</th>
            <th>Status</th>
            <th>Requested At</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {requests.map((r) => (
            <tr key={r.id}>
              <td>{r.id}</td>
              <td>{r.from_hospital_name || `Hospital #${r.from_hospital_id}`}</td>
              <td>{r.to_hospital_name || `Hospital #${r.to_hospital_id}`}</td>
              <td>{r.blood_group}</td>
              <td>{r.units_requested}</td>
              <td>{r.status}</td>
              <td>{new Date(r.created_at).toLocaleString()}</td>
              <td>
                {r.status === "pending" ? (
                  <>
                    <button onClick={() => handleApprove(r.id)}>✅ Approve</button>
                    <button onClick={() => handleReject(r.id)}>❌ Reject</button>
                    <button onClick={() => handleRemove(r.id)}>🗑 Remove</button>
                  </>
                ) : (
                  <>
                    <span>{r.status}</span>
                    <button onClick={() => handleRemove(r.id)}>🗑 Remove</button>
                  </>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default EmergencyRequestsAdmin;
