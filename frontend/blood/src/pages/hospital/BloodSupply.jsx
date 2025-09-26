import React, { useEffect, useState } from "react";
import API from "../../api/axios";
import HospitalDashboardLayout from "./HospitalDashboard";

function BloodSupply() {
  const [supplies, setSupplies] = useState([]);
  const [form, setForm] = useState({
    blood_group: "",
    received_units: 0,
    source: "Admin",
    storage_location: "Main Storage",
    status: "available",
  });

  const fetchSupplies = async () => {
    try {
      const res = await API.get("hospitals/supply/");
      setSupplies(res.data);
    } catch {
      setSupplies([]);
    }
  };

  useEffect(() => {
    fetchSupplies();
  }, []);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...form };
      await API.post("hospitals/supply/", payload);

      setForm({
        blood_group: "",
        received_units: 0,
        source: "Admin",
        storage_location: "Main Storage",
        status: "available",
      });
      fetchSupplies();
    } catch (err) {
      alert("❌ Error adding supply");
    }
  };

  
  const handleUseSupply = async (id) => {
    const units = prompt("Enter number of units to deduct:");
    if (!units || isNaN(units) || units <= 0) return;

    try {
      const res = await API.patch(`hospitals/supply/${id}/use/`, {
        units: parseInt(units),
      });
      alert(res.data.message || "✅ Supply updated successfully");
      fetchSupplies();
    } catch (err) {
      alert("❌ Error using supply (check available units)");
    }
  };

  
  const handleDeleteSupply = async (id) => {
    if (!window.confirm("🗑️ Are you sure you want to delete this supply?")) return;

    try {
      await API.delete(`hospitals/supply/${id}/delete/`);
      alert("🗑️ Supply deleted successfully");
      fetchSupplies();
    } catch (err) {
      alert("❌ Error deleting supply");
    }
  };

  
  const handleEditSupply = async (supply) => {
    const newReceived = prompt(
      `Edit received units for ${supply.blood_group}:`,
      supply.received_units
    );
    if (!newReceived || isNaN(newReceived) || newReceived < 0) return;

    const newSource = prompt(`Edit source:`, supply.source);
    const newStorage = prompt(`Edit storage location:`, supply.storage_location);
    const newStatus = prompt(
      `Edit status (available, reserved, expired, used):`,
      supply.status
    );

    try {
      await API.patch(`hospitals/supply/${supply.id}/update/`, {
        received_units: parseInt(newReceived),
        source: newSource,
        storage_location: newStorage,
        status: newStatus,
      });
      fetchSupplies();
    } catch (err) {
      alert("❌ Error editing supply");
    }
  };

  
  const formatDate = (dateStr) => {
    if (!dateStr) return "-";
    const d = new Date(dateStr);
    return d.toLocaleDateString("en-GB");
  };

  return (
    <HospitalDashboardLayout>
      <h2>🩸 Blood Supply</h2>
      <form onSubmit={handleSubmit} style={{ marginBottom: "20px" }}>
        <select
          name="blood_group"
          value={form.blood_group}
          onChange={handleChange}
          required
        >
          <option value="">Select Blood Group</option>
          {["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"].map((bg) => (
            <option key={bg} value={bg}>
              {bg}
            </option>
          ))}
        </select>

        <input
          type="number"
          name="received_units"
          placeholder="Units"
          value={form.received_units}
          onChange={handleChange}
          required
        />

        <select name="source" value={form.source} onChange={handleChange}>
          <option value="Admin">Admin</option>
          <option value="Donor">Donor</option>
          <option value="Hospital">Hospital</option>
        </select>

        <input
          type="text"
          name="storage_location"
          placeholder="Storage Location"
          value={form.storage_location}
          onChange={handleChange}
        />

        <select name="status" value={form.status} onChange={handleChange}>
          <option value="available">Available</option>
          <option value="reserved">Reserved</option>
          <option value="expired">Expired</option>
          <option value="used">Used</option>
        </select>

        <button type="submit">Add Supply</button>
      </form>

      <table border="1" cellPadding="10" style={{ width: "100%" }}>
        <thead>
          <tr>
            <th>Blood Group</th>
            <th>Received Units</th>
            <th>Used Units</th>
            <th>Available</th>
            <th>Source</th>
            <th>Date Received</th>
            <th>Expiry Date</th>
            <th>Storage</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {supplies.map((s) => (
            <tr key={s.id}>
              <td>{s.blood_group}</td>
              <td>{s.received_units}</td>
              <td>{s.used_units}</td>
              <td>{s.available_units}</td>
              <td>{s.source}</td>
              <td>{formatDate(s.date_received)}</td>
              <td>{formatDate(s.expiry_date)}</td>
              <td>{s.storage_location}</td>
              <td>{s.status}</td>
              <td>
                <button
                  onClick={() => handleUseSupply(s.id)}
                  disabled={s.available_units <= 0 || s.status !== "available"}
                >
                  Use Supply
                </button>
                <button
                  onClick={() => handleEditSupply(s)}
                  style={{ marginLeft: "5px", color: "blue" }}
                >
                  ✏️ Edit
                </button>
                <button
                  onClick={() => handleDeleteSupply(s.id)}
                  style={{ marginLeft: "5px", color: "red" }}
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </HospitalDashboardLayout>
  );
}

export default BloodSupply;
