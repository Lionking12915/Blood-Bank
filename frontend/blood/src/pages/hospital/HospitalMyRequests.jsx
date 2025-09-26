import React, { useEffect, useState } from "react";
import API from "../../api/axios";

function HospitalMyRequests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchRequests = async () => {
    try {
      const res = await API.get("/hospitals/requests/");
      setRequests(res.data);
    } catch (err) {
      console.log(err.response?.data);
      alert("❌ Failed to fetch hospital requests.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  if (loading) return <p>Loading requests...</p>;

  return (
    <div style={{ padding: "20px" }}>
      <h2>My Blood Requests</h2>
      {requests.length === 0 ? (
        <p>No requests found.</p>
      ) : (
        <table border="1" cellPadding="10" cellSpacing="0" width="100%">
          <thead>
            <tr>
              <th>ID</th>
              <th>Blood Group</th>
              <th>Units</th>
              <th>Urgency</th>
              <th>Status</th>
              <th>Created At</th>
            </tr>
          </thead>
          <tbody>
            {requests.map((req) => (
              <tr key={req.id}>
                <td>{req.id}</td>
                <td>{req.blood_group}</td>
                <td>{req.units_requested}</td>
                <td>{req.urgency}</td>
                <td
                  style={{
                    color:
                      req.status === "approved"
                        ? "green"
                        : req.status === "rejected"
                        ? "red"
                        : req.status === "priority"
                        ? "orange"
                        : "black",
                  }}
                >
                  {req.status}
                </td>
                <td>{new Date(req.created_at).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default HospitalMyRequests;
