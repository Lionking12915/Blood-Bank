import React, { useEffect, useState } from "react";
import API from "../../api/axios";
import HospitalDashboardLayout from "./HospitalDashboard";

function PatientRecords() {
  const [patients, setPatients] = useState([]);
  const [form, setForm] = useState({
    name: "",
    age: "",
    blood_group: "",
    contact: "",
    units_used: 1,
    notes: "",
  });

  const fetchPatients = async () => {
    try {
      const res = await API.get("hospitals/patients/");
      setPatients(res.data);
    } catch {
      setPatients([]);
    }
  };

  useEffect(() => {
    fetchPatients();
  }, []);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await API.post("hospitals/patients/", form);
      setForm({
        name: "",
        age: "",
        blood_group: "",
        contact: "",
        units_used: 1,
        notes: "",
      });
      fetchPatients();
    } catch {
      alert("❌ Error adding patient (check stock?)");
    }
  };

  return (
    <HospitalDashboardLayout>
      <h2>👩‍⚕️ Patient Records</h2>
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          name="name"
          placeholder="Patient Name"
          value={form.name}
          onChange={handleChange}
          required
        />
        <input
          type="number"
          name="age"
          placeholder="Age"
          value={form.age}
          onChange={handleChange}
          required
        />
        <select
          name="blood_group"
          value={form.blood_group}
          onChange={handleChange}
          required
        >
          <option value="">Blood Group</option>
          {["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"].map((bg) => (
            <option key={bg} value={bg}>
              {bg}
            </option>
          ))}
        </select>
        <input
          type="text"
          name="contact"
          placeholder="Contact Number"
          value={form.contact}
          onChange={handleChange}
          required
        />
        <input
          type="number"
          name="units_used"
          placeholder="Units Used"
          value={form.units_used}
          onChange={handleChange}
          required
        />
        <textarea
          name="notes"
          placeholder="Notes"
          value={form.notes}
          onChange={handleChange}
        ></textarea>
        <button type="submit">Add Patient</button>
      </form>

      <h3>📋 Patients List</h3>
      <table border="1" cellPadding="10" style={{ width: "100%" }}>
        <thead>
          <tr>
            <th>Patient ID</th>
            <th>Name</th>
            <th>Age</th>
            <th>Blood Group</th>
            <th>Contact</th>
            <th>Units Used</th>
            <th>Transfusion Date</th>
            <th>Notes</th>
          </tr>
        </thead>
        <tbody>
          {patients.map((p) => (
            <tr key={p.id}>
              <td>{p.id}</td>
              <td>{p.name}</td>
              <td>{p.age}</td>
              <td>{p.blood_group}</td>
              <td>{p.contact}</td>
              <td>{p.units_used}</td>
              <td>{p.transfusion_date}</td>
              <td>{p.notes}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </HospitalDashboardLayout>
  );
}

export default PatientRecords;
