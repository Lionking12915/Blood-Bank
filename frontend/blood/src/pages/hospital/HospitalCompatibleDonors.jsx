import React, { useState } from "react";
import API from "../../api/axios";

function HospitalCompatibleDonors() {
  const [bloodGroup, setBloodGroup] = useState("");
  const [donors, setDonors] = useState([]);

  const fetchDonors = async () => {
    try {
      const res = await API.get(`/hospitals/requests/donors/${bloodGroup}/`);
      setDonors(res.data);
    } catch {
      alert("❌ Failed to fetch compatible donors.");
    }
  };

  return (
    <div style={{ padding: "20px" }}>
      <h2>Compatible Donors</h2>
      <input
        type="text"
        placeholder="Enter Blood Group"
        value={bloodGroup}
        onChange={(e) => setBloodGroup(e.target.value)}
      />
      <button onClick={fetchDonors}>Fetch Donors</button>

      {donors.length > 0 ? (
        <ul>
          {donors.map((donor) => (
            <li key={donor.id}>
              {donor.name} - {donor.phone} - {donor.email}
            </li>
          ))}
        </ul>
      ) : (
        <p>No donors found.</p>
      )}
    </div>
  );
}

export default HospitalCompatibleDonors;
