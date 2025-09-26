import React, { useState, useEffect } from "react";
import API from "../../../api/axios";
import AdminDashboardLayout from "../../../components/AdminDashboardLayout";

function StockTransfer() {
  const [form, setForm] = useState({
    blood_group: "",
    units: "",
    from_location: "",
    from_camp: "",
    to_location: "",
    to_camp: "",
  });
  const [message, setMessage] = useState("");
  const [camps, setCamps] = useState([]);


  useEffect(() => {
    const fetchCamps = async () => {
      try {
        const res = await API.get("donationcamps/");
        setCamps(res.data);
      } catch (err) {
        console.error("Failed to fetch camps", err);
      }
    };
    fetchCamps();
  }, []);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    try {
      await API.post("inventory/transfer/", form);
      setMessage("✅ Stock transferred successfully!");
      setForm({
        blood_group: "",
        units: "",
        from_location: "",
        from_camp: "",
        to_location: "",
        to_camp: "",
      });
    } catch {
      setMessage("❌ Error transferring stock.");
    }
  };

  return (
    <AdminDashboardLayout>
      <h2>🔄 Stock Transfer</h2>
      <form onSubmit={handleSubmit}>
        
        <input
          type="text"
          name="blood_group"
          placeholder="Blood Group"
          value={form.blood_group}
          onChange={handleChange}
          required
        />

        
        <input
          type="number"
          name="units"
          placeholder="Units"
          value={form.units}
          onChange={handleChange}
          required
        />

        
        <input
          type="text"
          name="from_location"
          placeholder="From Location"
          value={form.from_location}
          onChange={handleChange}
          required
        />
        <select
          name="from_camp"
          value={form.from_camp}
          onChange={handleChange}
        >
          <option value="">-- Select From Camp --</option>
          {camps.map((c) => (
            <option key={c.id} value={c.name}>
              {c.name} @ {c.location}
            </option>
          ))}
        </select>

        
        <input
          type="text"
          name="to_location"
          placeholder="To Location"
          value={form.to_location}
          onChange={handleChange}
          required
        />
        <select
          name="to_camp"
          value={form.to_camp}
          onChange={handleChange}
        >
          <option value="">-- Select To Camp --</option>
          {camps.map((c) => (
            <option key={c.id} value={c.name}>
              {c.name} @ {c.location}
            </option>
          ))}
        </select>

        <button type="submit">Transfer</button>
      </form>

      {message && <p>{message}</p>}
    </AdminDashboardLayout>
  );
}

export default StockTransfer;
