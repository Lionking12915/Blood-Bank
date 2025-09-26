import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import API from "../../api/axios";
import AdminDashboardLayout from "../../components/AdminDashboardLayout";  

function Inventory() {
  const [inventory, setInventory] = useState([]);
  const [formData, setFormData] = useState({
    blood_group: "",
    quantity: "",
    expiry_date: "",
    location: "",
    camp_name: "",
    threshold: 5,
  });
  const [editingId, setEditingId] = useState(null);

  const fetchInventory = async () => {
    try {
      const res = await API.get("bloodinventory/");
      setInventory(res.data);
    } catch (err) {
      console.error("Error fetching inventory", err);
    }
  };

  useEffect(() => {
    fetchInventory();
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await API.patch(`bloodinventory/${editingId}/update/`, formData);
        alert("Stock updated!");
      } else {
        await API.post("bloodinventory/create/", formData);
        alert("Stock added!");
      }
      setFormData({ blood_group: "", quantity: "", expiry_date: "", location: "", threshold: 5 });
      setEditingId(null);
      fetchInventory();
    } catch (err) {
      alert("Error saving stock");
      console.error(err);
    }
  };

  const handleEdit = (item) => {
    setFormData(item);
    setEditingId(item.id);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this stock?")) return;
    try {
      await API.delete(`bloodinventory/${id}/delete/`);
      alert("Stock deleted!");
      fetchInventory();
    } catch (err) {
      alert("Error deleting stock");
      console.error(err);
    }
  };

  return (
    <AdminDashboardLayout>
      <div style={{ padding: "20px" }}>
        <h2>Blood Inventory Management</h2>
        <p>Manage and monitor blood stock efficiently.</p>

        <nav style={{ marginBottom: "20px" }}>
          <Link to="/admin/inventory/transfer" style={{ marginRight: "15px" }}>🔄 Stock Transfer</Link>
          <Link to="/admin/inventory/expiry" style={{ marginRight: "15px" }}>⏳ Expiry Alerts</Link>
          <Link to="/admin/inventory/low-stock" style={{ marginRight: "15px" }}>⚠️ Low Stock Alerts</Link>
          <Link to="/admin/inventory/compatibility" style={{ marginRight: "15px" }}>🩸 Compatibility Check</Link>
        </nav>

        <form onSubmit={handleSubmit} style={{ marginBottom: "20px" }}>
          <input type="text" name="blood_group" placeholder="Blood Group" value={formData.blood_group} onChange={handleChange} required />
          <input type="number" name="quantity" placeholder="Quantity" value={formData.quantity} onChange={handleChange} required />
          <input type="date" name="expiry_date" value={formData.expiry_date} onChange={handleChange} required />
          <input type="text" name="location" placeholder="Location" value={formData.location} onChange={handleChange} required />
          <input type="text" name="camp_name"placeholder="Camp Name"value={formData.camp_name} onChange={handleChange} />
          <input type="number" name="threshold" placeholder="Threshold" value={formData.threshold} onChange={handleChange} />
          <button type="submit">{editingId ? "Update Stock" : "Add Stock"}</button>
        </form>

        <table border="1" cellPadding="10" style={{ width: "100%" }}>
          <thead>
            <tr>
              <th>Blood Group</th>
              <th>Quantity</th>
              <th>Expiry Date</th>
              <th>Location</th>
              <th>Camp</th> 
              <th>Threshold</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {inventory.map((item) => (
              <tr key={item.id}>
                <td>{item.blood_group}</td>
                <td>{item.quantity}</td>
                <td>{item.expiry_date}</td>
                <td>{item.location}</td>
                <td>{item.camp_name || "—"}</td>
                <td>{item.threshold}</td>
                <td>
                  <button onClick={() => handleEdit(item)}>✏️ Edit</button>
                  <button onClick={() => handleDelete(item.id)}>❌ Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminDashboardLayout>
  );
}

export default Inventory;
