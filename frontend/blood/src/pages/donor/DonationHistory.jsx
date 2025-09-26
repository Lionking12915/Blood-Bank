import React, { useState, useEffect } from "react";
import API from "../../api/axios";
import { Link } from "react-router-dom";

const DonationHistory = () => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const res = await API.get("donors/history/");
        setHistory(res.data);
      } catch {
        setError("Failed to load donation history.");
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, []);

  const cancelDonation = async (id) => {
    if (!window.confirm("Cancel this donation?")) return;
    try {
      await API.patch(`donors/donation/${id}/cancel/`);
      alert("Donation cancelled.");
      setHistory(history.filter((d) => d.id !== id)); 
    } catch {
      alert("Failed to cancel donation.");
    }
  };

  if (loading) return <p>Loading...</p>;
  if (error) return <p style={{ color: "red" }}>{error}</p>;

  const today = new Date().toISOString().split("T")[0];
  const upcoming = history.filter((d) => d.status === "scheduled" && d.date >= today);
  const past = history.filter((d) => d.status !== "scheduled" || d.date < today);

  const renderDonation = (donation, showCancel = false) => (
    <li key={donation.id}>
      <strong>{donation.date}</strong> –{" "}
      {donation.camp_name || "No camp"} {donation.camp_location && `@ ${donation.camp_location}`} (
      <span
        style={{
          color:
            donation.status === "completed"
              ? "green"
              : donation.status === "cancelled"
              ? "red"
              : "orange",
        }}
      >
        {donation.status}
      </span>
      )
      {showCancel && (
        <button
          onClick={() => cancelDonation(donation.id)}
          style={{
            marginLeft: "10px",
            background: "red",
            color: "white",
            border: "none",
            padding: "5px 10px",
            cursor: "pointer",
            borderRadius: "4px",
          }}
        >
          Cancel
        </button>
      )}
    </li>
  );

  return (
    <div style={{ padding: "20px" }}>
      <h2>Donation History</h2>

      
      <div style={{ marginBottom: "15px" }}>
        <Link to="/donor/schedule">
          <button
            style={{
              marginRight: "10px",
              padding: "8px 12px",
              background: "blue",
              color: "white",
              border: "none",
              cursor: "pointer",
              borderRadius: "4px",
            }}
          >
            Schedule Donation
          </button>
        </Link>

        <Link to="/donor/rewards">
          <button
            style={{
              padding: "8px 12px",
              background: "green",
              color: "white",
              border: "none",
              cursor: "pointer",
              borderRadius: "4px",
            }}
          >
            View Rewards
          </button>
        </Link>
      </div>

      <h3>Upcoming Donations</h3>
      {upcoming.length ? <ul>{upcoming.map((d) => renderDonation(d, true))}</ul> : <p>No upcoming donations.</p>}

      <h3 style={{ marginTop: "20px" }}>Past Donations</h3>
      {past.length ? <ul>{past.map((d) => renderDonation(d))}</ul> : <p>No past donations found.</p>}
    </div>
  );
};

export default DonationHistory;
