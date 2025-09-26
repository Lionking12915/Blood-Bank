import React, { useState } from "react";
import API from "../../api/axios";

function HospitalCheckAvailability() {
  const [bloodGroup, setBloodGroup] = useState("");
  const [availability, setAvailability] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const bloodGroups = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

  const handleCheck = async () => {
    if (!bloodGroup) {
      setError("⚠️ Please select a blood group");
      return;
    }

    setLoading(true);
    setError("");
    setAvailability(null);

    try {
      const res = await API.get(
        `/hospitals/requests/availability/${bloodGroup}/`
      );
      setAvailability(res.data); 
    } catch {
      setError("❌ Failed to check blood availability.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: "20px", maxWidth: "400px" }}>
      <h2>Check Blood Availability</h2>

      
      <select
        value={bloodGroup}
        onChange={(e) => setBloodGroup(e.target.value)}
        style={{ marginBottom: "10px", padding: "8px", width: "100%" }}
      >
        <option value="">-- Select Blood Group --</option>
        {bloodGroups.map((group) => (
          <option key={group} value={group}>
            {group}
          </option>
        ))}
      </select>

      <button
        onClick={handleCheck}
        style={{
          padding: "8px 16px",
          cursor: "pointer",
          background: "#007bff",
          color: "white",
          border: "none",
          borderRadius: "5px",
        }}
      >
        {loading ? "Checking..." : "Check"}
      </button>

      
      {error && <p style={{ color: "red", marginTop: "10px" }}>{error}</p>}

      
        {availability && !error && (
          <div style={{ marginTop: "15px" }}>
            <p>
              ✅ Total Available Units for <b>{availability.blood_group}</b>:{" "}
              <b>{availability.available_units}</b>
            </p>

            
            <ul style={{ paddingLeft: "20px" }}>
              {availability.camps.map((camp, idx) => (
                <li key={idx}>
                  🏥 {camp.camp_name} ({camp.location}) → {camp.units} units
                </li>
              ))}
            </ul>
          </div>
        )}

    </div>
  );
}

export default HospitalCheckAvailability;
