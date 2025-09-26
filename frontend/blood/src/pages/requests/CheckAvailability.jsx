import React, { useState } from "react";
import API from "../../api/axios";

function CheckAvailability() {
  const [bloodGroup, setBloodGroup] = useState("");
  const [availability, setAvailability] = useState(null);

  const handleCheck = async () => {
    try {
      const res = await API.get(`requests/check/${bloodGroup}/`);
      setAvailability(res.data);
    } catch {
      alert("Failed to check availability.");
    }
  };

  return (
    <div style={{ padding: "20px" }}>
      <h2>Check Blood Availability</h2>
      <input
        type="text"
        placeholder="Enter blood group (e.g., O+)"
        value={bloodGroup}
        onChange={(e) => setBloodGroup(e.target.value)}
      />
      <button onClick={handleCheck}>Check</button>

      {availability && (
        <div style={{ marginTop: "20px" }}>
          <h3>Results</h3>
          <p>
            Blood Group: <strong>{availability.blood_group}</strong>
          </p>
          <p>Available Units: {availability.available_units}</p>
          <p>Locations: {availability.locations.join(", ") || "None"}</p>
        </div>
      )}
    </div>
  );
}

export default CheckAvailability;
