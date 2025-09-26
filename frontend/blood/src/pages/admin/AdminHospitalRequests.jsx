import React, { useEffect, useState } from "react";
import API from "../../api/axios";

function AdminHospitalRequests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchRequests = async () => {
    try {
      const res = await API.get("/hospitals/requests/all/"); 
    } catch (err) {
      console.log(err.response?.data);
      alert("❌ Failed to fetch hospital requests.");
    } finally {
      setLoading(false);
    }
  };

  const handleAction = async (id, action) => {
    try {
      await API.patch(`/hospitals/requests/${id}/${action}/`);
      fetchRequests(); 
    } catch {
      alert(`❌ Failed to ${action} request.`);
    }
  };

  const handleDelete = async (id) => {
    try {
      await API.delete(`/hospitals/requests/${id}/delete/`);
      fetchRequests(); 
    } catch {
      alert("❌ Failed to delete request.");
    }
  };

  const handleSendUnits = async (id, units) => {
    if (!units || units <= 0) {
      alert("⚠️ Please enter valid units.");
      return;
    }
    try {
      await API.post(`/hospitals/requests/${id}/send/`, { units });
      alert("✅ Units sent successfully!");
      fetchRequests(); 
    } catch (err) {
      alert(
        "❌ Failed to send units: " +
          (err.response?.data?.error || "Unknown error")
      );
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  if (loading) return <p>Loading requests...</p>;

  return (
    <div style={{ padding: "20px" }}>
      <h2>Admin: Manage Hospital Requests</h2>
      {requests.length === 0 ? (
        <p>No requests available.</p>
      ) : (
        <table border="1" cellPadding="10" cellSpacing="0" width="100%">
          <thead>
            <tr>
              <th>ID</th>
              <th>Hospital</th>
              <th>Blood Group</th>
              <th>Units Requested</th>
              <th>Urgency</th>
              <th>Status</th>
              <th>Actions</th>
              <th>Send Units</th>
            </tr>
          </thead>
          <tbody>
            {requests.map((req) => (
              <tr key={req.id}>
                <td>{req.id}</td>
                <td>{req.hospital_name}</td>
                <td>{req.blood_group}</td>
                <td>{req.units_requested}</td>
                <td>{req.urgency}</td>
                <td>{req.status}</td>
                <td>
                  <button onClick={() => handleAction(req.id, "approve")}>
                    Approve
                  </button>
                  <button onClick={() => handleAction(req.id, "reject")}>
                    Reject
                  </button>
                  <button onClick={() => handleAction(req.id, "priority")}>
                    Priority
                  </button>
                  <button
                    onClick={() => {
                      if (
                        window.confirm(
                          "Are you sure you want to delete this request?"
                        )
                      ) {
                        handleDelete(req.id);
                      }
                    }}
                    style={{
                      backgroundColor: "red",
                      color: "white",
                      marginLeft: "5px",
                    }}
                  >
                    Delete
                  </button>
                </td>
                <td>
                  <input
                    type="number"
                    min="1"
                    placeholder="Units"
                    onChange={(e) => (req.unitsToSend = e.target.value)}
                  />
                  <button
                    onClick={() => handleSendUnits(req.id, req.unitsToSend)}
                    style={{
                      backgroundColor: "green",
                      color: "white",
                      marginLeft: "5px",
                    }}
                  >
                    Send
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default AdminHospitalRequests;
