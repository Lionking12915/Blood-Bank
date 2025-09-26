import React, { useState, useEffect } from "react";
import API from "../../api/axios";
import { useNavigate } from "react-router-dom";

function ScheduleDonation() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    date: "",
    status: "scheduled",
    camp: "",
    blood_group: "",
    quantity: 1,
    location: "",
  });
  const [camps, setCamps] = useState([]);
  const [approved, setApproved] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

 
  useEffect(() => {
    const fetchCamps = async () => {
      try {
        const res = await API.get("donationcamps/");
        setCamps(res.data);
      } catch {
        console.error("Failed to fetch camps");
      }
    };
    fetchCamps();
  }, []);

  
  useEffect(() => {
    const checkApproval = async () => {
      try {
        const res = await API.get("donors/check-eligibility/");
        setApproved(res.data.approved ?? false);
      } catch {
        setApproved(false);
      }
    };
    checkApproval();
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    try {
      await API.post("donors/schedule/", formData);
      setSuccess("✅ Donation scheduled successfully!");
      setTimeout(() => navigate("/donor/history"), 1500);
    } catch {
      setError("❌ Failed to schedule donation. Try again.");
    }
  };

 
  if (approved === false) {
    return (
      <div style={{ padding: "20px", color: "red" }}>
        <h2>Schedule a Donation</h2>
        <p>Your donor profile is not approved yet. Please wait for admin approval.</p>
      </div>
    );
  }

  return (
    <div style={{ padding: "20px" }}>
      <h2>Schedule a Donation</h2>
      {error && <p style={{ color: "red" }}>{error}</p>}
      {success && <p style={{ color: "green" }}>{success}</p>}

      <form onSubmit={handleSubmit}>
        
        <label>Date:</label>
        <input
          type="date"
          name="date"
          value={formData.date}
          onChange={handleChange}
          required
        />
        <br /><br />

        
        <label>Blood Group:</label>
        <select
          name="blood_group"
          value={formData.blood_group}
          onChange={handleChange}
          required
        >
          <option value="">-- Select Blood Group --</option>
          <option value="A+">A+</option>
          <option value="A-">A-</option>
          <option value="B+">B+</option>
          <option value="B-">B-</option>
          <option value="O+">O+</option>
          <option value="O-">O-</option>
          <option value="AB+">AB+</option>
          <option value="AB-">AB-</option>
        </select>
        <br /><br />

        
        <label>Camp:</label>
        <select
          name="camp"
          value={formData.camp}
          onChange={handleChange}
          required
        >
          <option value="">-- Select Camp --</option>
          {camps.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <br /><br />

        
        <label>Location:</label>
        <input
          type="text"
          name="location"
          value={formData.location}
          onChange={handleChange}
          placeholder="Enter donation location"
          required
        />
        <br /><br />

        
        <label>Quantity (units):</label>
        <input
          type="number"
          name="quantity"
          value={formData.quantity}
          onChange={handleChange}
          min="1"
          required
        />
        <br /><br />

        
        <label>Status:</label>
        <select
          name="status"
          value={formData.status}
          onChange={handleChange}
        >
          <option value="scheduled">Scheduled</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
        </select>
        <br /><br />

        <button type="submit">Schedule</button>
      </form>
    </div>
  );
}

export default ScheduleDonation;
