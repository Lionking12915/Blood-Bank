import React, { useEffect, useState } from "react";
import API from "../../api/axios";

function Donors() {
  const [donors, setDonors] = useState([]);

  const fetchDonors = async () => {
    const res = await API.get("donors/");
    setDonors(res.data);
  };

  const handleApprove = async (id) => {
    await API.patch(`donors/${id}/approve/`);
    fetchDonors();
  };

  const handleReject = async (id) => {
    await API.patch(`donors/${id}/reject/`);
    fetchDonors();
  };

  useEffect(() => {
    fetchDonors();
  }, []);

  return (
    <div style={{ padding: "20px" }}>
      <h2>Donor Management</h2>
      <ul>
        {donors.map((donor) => (
          <li key={donor.id}>
            {donor.name} – {donor.blood_group} –{" "}
            {donor.is_approved ? (
              <span style={{ color: "green" }}>Approved</span>
            ) : (
              <span style={{ color: "red" }}>Pending</span>
            )}
            {!donor.is_approved && (
              <>
                <button onClick={() => handleApprove(donor.id)}>Approve</button>
                <button onClick={() => handleReject(donor.id)}>Reject</button>
              </>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default Donors;
