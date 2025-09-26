import React from "react";
import { Link } from "react-router-dom";
import "./Dashboard.css"; 

const DonorDashboard = () => {
  return (
    <div className="donor-dashboard">
      <h2>Donor Dashboard</h2>
      <p>Welcome to your donor panel. Choose an option below:</p>

      <div className="dashboard-links">
        <Link to="/donor/eligibility" className="dashboard-card">
          🩺 Eligibility Check
        </Link>
        <Link to="/donor/schedule" className="dashboard-card">
          📅 Schedule Donation
        </Link>
        <Link to="/donor/history" className="dashboard-card">
          📖 Donation History
        </Link>
        <Link to="/donor/rewards" className="dashboard-card">
          🏅 Rewards & Recognition
        </Link>
        <Link to="/requests/dashboard" className="dashboard-card">
          🩸 Request Blood
        </Link>
        
      </div>
    </div>
  );
};

export default DonorDashboard;
