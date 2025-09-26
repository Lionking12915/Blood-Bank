import React, { useEffect, useState } from "react";
import API from "../../api/axios";
import HospitalDashboardLayout from "./HospitalDashboard";

function EmergencyRequests() {
  const [requests, setRequests] = useState([]);
  const [form, setForm] = useState({
    to_hospital: "",
    blood_group: "",
    units_requested: 0,
  });
  const [hospitals, setHospitals] = useState([]);
  const [currentHospitalId, setCurrentHospitalId] = useState(null);

  
  const fetchRequests = async () => {
    try {
      const res = await API.get("hospitals/emergency/my/");
      setRequests(res.data);
    } catch {
      setRequests([]);
    }
  };

  const fetchHospitals = async () => {
    try {
      const res = await API.get("hospitals/");
      setHospitals(res.data);

      const me = res.data.find(
        (h) => h.user === parseInt(localStorage.getItem("user_id"))
      );
      if (me) setCurrentHospitalId(me.id);
    } catch {
      setHospitals([]);
    }
  };

  useEffect(() => {
    fetchRequests();
    fetchHospitals();
  }, []);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await API.post("hospitals/emergency/", form);
      setForm({ to_hospital: "", blood_group: "", units_requested: 0 });
      fetchRequests();
    } catch {
      alert("❌ Error sending request");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this request?")) return;
    try {
      await API.delete(`hospitals/emergency/${id}/delete/`);
      fetchRequests();
    } catch {
      alert("❌ Error deleting request");
    }
  };

  const handleEdit = async (req) => {
    const newUnits = prompt("Enter new number of units:", req.units_requested);
    if (!newUnits || isNaN(newUnits) || newUnits <= 0) return;

    try {
      await API.patch(`hospitals/emergency/${req.id}/update/`, {
        units_requested: parseInt(newUnits),
      });
      fetchRequests();
    } catch {
      alert("❌ Error updating request");
    }
  };

  return (
    <HospitalDashboardLayout>
      <h2>🚨 Emergency Requests</h2>
      <form onSubmit={handleSubmit}>
        <select
          name="to_hospital"
          value={form.to_hospital}
          onChange={handleChange}
          required
        >
          <option value="">Select Hospital</option>
          {hospitals
            .filter((h) => h.approved && h.id !== currentHospitalId)
            .map((h) => (
              <option key={h.id} value={h.id}>
                {h.name}
              </option>
            ))}
        </select>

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
          type="number"
          name="units_requested"
          placeholder="Units"
          value={form.units_requested}
          onChange={handleChange}
          required
        />
        <button type="submit">Send Request</button>
      </form>

      <h3>📋 My Requests</h3>
      <table border="1" cellPadding="10" style={{ width: "100%" }}>
        <thead>
          <tr>
            <th>From</th>
            <th>To</th>
            <th>Blood Group</th>
            <th>Units</th>
            <th>Status</th>
            <th>Fulfilled By</th>
            <th>Fulfilled At</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {requests.map((r) => (
            <tr key={r.id}>
              <td>{r.from_hospital_name}</td>
              <td>{r.to_hospital_name}</td>
              <td>{r.blood_group}</td>
              <td>{r.units_requested}</td>
              <td>{r.status}</td>
              <td>{r.fulfilled_by_name || "—"}</td>
              <td>{r.fulfilled_at ? new Date(r.fulfilled_at).toLocaleString() : "—"}</td>
              <td>
                {r.status === "pending" && (
                  <>
                    <button onClick={() => handleEdit(r)}>✏️ Edit</button>
                    <button onClick={() => handleDelete(r.id)}>🗑️ Delete</button>
                  </>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </HospitalDashboardLayout>
  );
}

export default EmergencyRequests;
