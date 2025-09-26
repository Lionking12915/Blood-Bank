import React, { useState } from "react";
import API from "../../api/axios";

function CompatibleDonors() {
  const [bloodGroup, setBloodGroup] = useState("");
  const [donors, setDonors] = useState([]);

  const fetchDonors = async () => {
    try {
      const res = await API.get(`requests/donors/${bloodGroup}/`);
      setDonors(res.data);
    } catch {
      alert("Failed to fetch compatible donors.");
    }
  };

  return (
    <div style={{ padding: "20px" }}>
      <h2>Find Compatible Donors</h2>

      <input
        type="text"
        placeholder="Enter blood group (e.g., A+)"
        value={bloodGroup}
        onChange={(e) => setBloodGroup(e.target.value)}
      />
      <button onClick={fetchDonors} style={{ marginLeft: "10px" }}>
        Find Donors
      </button>

      {donors.length > 0 && (
        <ul style={{ marginTop: "20px" }}>
          {donors.map((d) => (
            <li key={d.id} style={{ marginBottom: "15px" }}>
              <strong>{d.name}</strong> – Last donation: {d.last_donation || "N/A"}
              <br />
              📞 <a href={`tel:${d.phone}`}>{d.phone}</a>
              <br />
              ✉️ <a href={`mailto:${d.email}`}>{d.email}</a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default CompatibleDonors;
