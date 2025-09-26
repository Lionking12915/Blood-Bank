
import React, { useState } from "react";
import API from "../../api/axios";

function BloodRequestForm() {
  const [formData, setFormData] = useState({
    blood_group: "",
    quantity: "",
    urgency: "normal",
  });
  const [msg, setMsg] = useState("");

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMsg("");
    try {
      await API.post("bloodrequests/create/", formData);

      setMsg("✅ Request submitted successfully!");
      setFormData({ blood_group: "", quantity: "", urgency: "normal" });
    } catch {
      setMsg("❌ Failed to submit request.");
    }
  };

  return (
    <div style={{ padding: "20px" }}>
      <h2>Request Blood</h2>
      {msg && <p>{msg}</p>}

      <form onSubmit={handleSubmit}>
        <label>Blood Group:</label>
        <input
          type="text"
          name="blood_group"
          value={formData.blood_group}
          onChange={handleChange}
          required
        />
        <br /><br />

        <label>Quantity (units):</label>
        <input
          type="number"
          name="quantity"
          value={formData.quantity}
          onChange={handleChange}
          required
        />
        <br /><br />

        <label>Urgency:</label>
        <select name="urgency" value={formData.urgency} onChange={handleChange}>
          <option value="normal">Normal</option>
          <option value="emergency">Emergency</option>
        </select>
        <br /><br />

        <button type="submit">Submit Request</button>
      </form>
    </div>
  );
}

export default BloodRequestForm;
