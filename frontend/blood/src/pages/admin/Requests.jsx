import React, { useEffect, useState } from "react";
import API from "../../api/axios";

function Requests() {
  const [requests, setRequests] = useState([]);

  
  const fetchRequests = async () => {
    try {
      const res = await API.get("bloodrequests/");
      setRequests(res.data);
    } catch {
      alert("Failed to load requests.");
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  
  const handleApprove = async (id) => {
    await API.patch(`requests/${id}/approve/`);
    fetchRequests();
  };

  
  const handleReject = async (id) => {
    await API.patch(`requests/${id}/reject/`);
    fetchRequests();
  };

  
  const handlePriority = async (id) => {
    await API.patch(`requests/${id}/priority/`);
    fetchRequests();
  };

  return (
    <div style={{ padding: "20px" }}>
      <h2>Blood Requests Management</h2>

      {requests.length === 0 ? (
        <p>No requests available.</p>
      ) : (
        <table border="1" cellPadding="10" style={{ width: "100%", marginTop: "20px" }}>
          <thead>
            <tr>
              <th>ID</th>
              <th>Requester</th>
              <th>Blood Group</th>
              <th>Quantity</th>
              <th>Urgency</th>
              <th>Status</th>
              <th>Created At</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {requests.map((req) => (
              <tr key={req.id}>
                <td>{req.id}</td>
                <td>{req.requester}</td>
                <td>{req.blood_group}</td>
                <td>{req.quantity}</td>
                <td>{req.urgency}</td>
                <td
                  style={{
                    color:
                      req.status === "priority"
                        ? "red"
                        : req.status === "approved"
                        ? "green"
                        : req.status === "rejected"
                        ? "gray"
                        : "blue",
                  }}
                >
                  {req.status}
                </td>
                <td>{new Date(req.created_at).toLocaleString()}</td>
                <td>
                  {req.status === "pending" && (
                    <>
                      <button onClick={() => handleApprove(req.id)}>Approve</button>{" "}
                      <button onClick={() => handleReject(req.id)}>Reject</button>{" "}
                      <button onClick={() => handlePriority(req.id)}>Mark Priority</button>
                    </>
                  )}
                  {req.status !== "pending" && <em>No actions</em>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default Requests;
