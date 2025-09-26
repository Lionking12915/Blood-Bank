import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api/axios";

const Register = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    user_type: "donor", 
    
    name: "",
    blood_group: "",
    age: "",
    weight: "",
    phone: "",   
    medical_conditions: "",
    
    hospital_name: "",
    location: "",     
    contact: ""       
  });
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await API.post("register/", formData); 
      alert("Registration successful! Please login.");
      navigate("/login");
    } catch (err) {
      setError("Error registering user. Please try again.");
    }
  };

  return (
    <div className="register-container">
      <h2>Register</h2>
      {error && <p style={{ color: "red" }}>{error}</p>}

      <form onSubmit={handleSubmit}>
        
        <input
          type="text"
          name="username"
          placeholder="Username"
          value={formData.username}
          onChange={handleChange}
          required
        />
        <input
          type="email"
          name="email"
          placeholder="Email"
          value={formData.email}
          onChange={handleChange}
        />
        <input
          type="password"
          name="password"
          placeholder="Password"
          value={formData.password}
          onChange={handleChange}
          required
        />

        <select
          name="user_type"
          value={formData.user_type}
          onChange={handleChange}
        >
          <option value="donor">Donor</option>
          <option value="hospital">Hospital</option>
          <option value="admin">Admin</option>
        </select>

        
        {formData.user_type === "donor" && (
          <>
            <input
              type="text"
              name="name"
              placeholder="Full Name"
              value={formData.name}
              onChange={handleChange}
              required
            />
            <input
              type="text"
              name="blood_group"
              placeholder="Blood Group"
              value={formData.blood_group}
              onChange={handleChange}
              required
            />
            <input
              type="number"
              name="age"
              placeholder="Age"
              value={formData.age}
              onChange={handleChange}
              required
            />
            <input
              type="number"
              name="weight"
              placeholder="Weight (kg)"
              value={formData.weight}
              onChange={handleChange}
              required
            />
            <input
              type="text"
              name="phone"
              placeholder="Phone Number"
              value={formData.phone}
              onChange={handleChange}
              required
            />
            <textarea
              name="medical_conditions"
              placeholder="Medical Conditions (if any)"
              value={formData.medical_conditions}
              onChange={handleChange}
            />
          </>
        )}

        
        {formData.user_type === "hospital" && (
          <>
            <input
              type="text"
              name="hospital_name"
              placeholder="Hospital Name"
              value={formData.hospital_name}
              onChange={handleChange}
              required
            />
            <textarea
              name="location"   
              placeholder="Hospital Location"
              value={formData.location}
              onChange={handleChange}
              required
            />
            <input
              type="text"
              name="contact"    
              placeholder="Contact Number"
              value={formData.contact}
              onChange={handleChange}
              required
            />
          </>
        )}

        <button type="submit">Register</button>
      </form>
    </div>
  );
};

export default Register;
