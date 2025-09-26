import React, { useState } from "react";
import BloodRequestForm from "./HospitalBloodRequestForm";
import MyRequests from "./HospitalMyRequests";
import CheckAvailability from "./HospitalCheckAvailability";
import CompatibleDonors from "./HospitalCompatibleDonors";

function HospitalRequestDashboard() {
  const [tab, setTab] = useState("form");

  return (
    <div style={{ padding: "20px" }}>
      <h2>🏥 Hospital Blood Request Dashboard</h2>

      
      <div style={{ marginBottom: "20px" }}>
        <button onClick={() => setTab("form")}>➕ New Blood Request</button>
        <button onClick={() => setTab("my")}>📋 Hospital Requests</button>
        <button onClick={() => setTab("check")}>🔍 Check Blood Availability</button>
        <button onClick={() => setTab("donors")}>🚨 Find Compatible Donors</button>
      </div>

      
      {tab === "form" && <BloodRequestForm />}
      {tab === "my" && <MyRequests />}
      {tab === "check" && <CheckAvailability />}
      {tab === "donors" && <CompatibleDonors />}
    </div>
  );
}

export default HospitalRequestDashboard;
