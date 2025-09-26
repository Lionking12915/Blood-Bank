import React, { useState } from "react";
import BloodRequestForm from "./BloodRequestForm";
import MyRequests from "./MyRequests";
import CheckAvailability from "./CheckAvailability";
import CompatibleDonors from "./CompatibleDonors";

function RequestDashboard() {
  const [tab, setTab] = useState("form");

  return (
    <div style={{ padding: "20px" }}>
      <h2>Blood Request Dashboard</h2>

      {/* Navigation Tabs */}
      <div style={{ marginBottom: "20px" }}>
        <button onClick={() => setTab("form")}>➕ New Request</button>
        <button onClick={() => setTab("my")}>📋 My Requests</button>
        <button onClick={() => setTab("check")}>🔍 Check Availability</button>
        <button onClick={() => setTab("donors")}>🚨 Compatible Donors</button>
      </div>

      {/* Render selected component */}
      {tab === "form" && <BloodRequestForm />}
      {tab === "my" && <MyRequests />}
      {tab === "check" && <CheckAvailability />}
      {tab === "donors" && <CompatibleDonors />}
    </div>
  );
}

export default RequestDashboard;
