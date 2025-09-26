import React, { useState } from "react";
import API from "../../api/axios";

function HospitalBloodRequestForm() {
  const [formData, setFormData] = useState({
    blood_group: "",
    units_requested: "",
    urgency: "normal",
    patient_name: "",
    case_details: "",
  });
  const [msg, setMsg] = useState("");

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMsg("");
    try {
      await API.post("/hospitals/requests/create/", {
        ...formData,
        units_requested: Number(formData.units_requested),
      });
      setMsg("✅ Hospital request submitted successfully!");
      setFormData({
        blood_group: "",
        units_requested: "",
        urgency: "normal",
        patient_name: "",
        case_details: "",
      });
    } catch (err) {
      console.log(err.response?.data);
      setMsg("❌ Failed to submit request.");
    }
  };

  return (
    <div style={{ padding: "20px" }}>
      <h2>New Blood Request</h2>
      {msg && <p>{msg}</p>}
      <form onSubmit={handleSubmit}>
        <div>
          <label>Blood Group:</label>
          <input
            type="text"
            name="blood_group"
            value={formData.blood_group}
            onChange={handleChange}
            required
          />
        </div>
        <div>
          <label>Units Requested:</label>
          <input
            type="number"
            name="units_requested"
            value={formData.units_requested}
            onChange={handleChange}
            required
          />
        </div>
        <div>
          <label>Urgency:</label>
          <select name="urgency" value={formData.urgency} onChange={handleChange}>
            <option value="normal">Normal</option>
            <option value="urgent">Urgent</option>
          </select>
        </div>
        <div>
          <label>Patient Name:</label>
          <input
            type="text"
            name="patient_name"
            value={formData.patient_name}
            onChange={handleChange}
          />
        </div>
        <div>
          <label>Case Details:</label>
          <textarea
            name="case_details"
            value={formData.case_details}
            onChange={handleChange}
          />
        </div>
        <button type="submit">Submit Request</button>
      </form>
    </div>
  );
}

export default HospitalBloodRequestForm;
