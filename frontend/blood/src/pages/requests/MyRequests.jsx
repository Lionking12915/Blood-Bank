import React, { useEffect, useState } from "react";
import API from "../../api/axios";

function MyRequests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRequests = async () => {
      try {
        const res = await API.get("requests/my/");
        setRequests(res.data);
      } catch {
        alert("Failed to fetch your requests.");
      } finally {
        setLoading(false);
      }
    };
    fetchRequests();
  }, []);

  if (loading) return <p>Loading your requests...</p>;

  return (
    <div style={{ padding: "20px" }}>
      <h2>My Requests</h2>
      {requests.length === 0 ? (
        <p>No requests found.</p>
      ) : (
        <ul>
          {requests.map((req) => (
            <li key={req.id}>
              {req.blood_group} ({req.quantity} units) – 
              <span style={{ color: req.status === "priority" ? "red" : "blue" }}>
                {req.status}
              </span> – {req.urgency}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default MyRequests;
