import React, { useState } from "react";
import API from "../../api/axios";

function RegisterDonor() {
  const [form, setForm] = useState({
    name: "", blood_group: "", age: "", weight: "", medical_conditions: ""
  });

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await API.post("donors/register/", form);
      alert("Donor profile created!");
    } catch {
      alert("Error creating donor profile");
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <input name="name" placeholder="Name" onChange={handleChange} />
      <input name="blood_group" placeholder="Blood Group" onChange={handleChange} />
      <input type="number" name="age" placeholder="Age" onChange={handleChange} />
      <input type="number" name="weight" placeholder="Weight" onChange={handleChange} />
      <textarea name="medical_conditions" placeholder="Medical Conditions" onChange={handleChange}></textarea>
      <button type="submit">Register</button>
    </form>
  );
}
export default RegisterDonor;
