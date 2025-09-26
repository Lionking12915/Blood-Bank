import React, { useEffect, useState } from "react";
import API from "../../api/axios";
import HospitalDashboardLayout from "./HospitalDashboard";

function HospitalInventory() {
  const [inventory, setInventory] = useState([]);

  const fetchInventory = async () => {
    try {
      const res = await API.get("hospitals/inventory/");
      setInventory(res.data);
    } catch {
      setInventory([]);
    }
  };

  useEffect(() => {
    fetchInventory();
  }, []);

  const handleUpdate = async (blood_group, currentUnits) => {
    const newUnits = prompt(
      `Enter new units for ${blood_group}:`,
      currentUnits
    );
    if (!newUnits || isNaN(newUnits) || newUnits < 0) return;

    try {
      await API.patch(`hospitals/inventory/${blood_group}/update/`, {
        units: parseInt(newUnits),
      });
      fetchInventory();
    } catch {
      alert("❌ Error updating inventory");
    }
  };

  return (
    <HospitalDashboardLayout>
      <h2>🧾 Hospital Inventory</h2>
      {inventory.length === 0 ? (
        <p>No inventory found. Please add supplies.</p>
      ) : (
        <table border="1" cellPadding="10" style={{ width: "100%" }}>
          <thead>
            <tr>
              <th>Blood Group</th>
              <th>Units</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {inventory.map((i, idx) => (
              <tr key={idx}>
                <td>{i.blood_group}</td>
                <td>{i.units}</td>
                <td>
                  <button onClick={() => handleUpdate(i.blood_group, i.units)}>
                    ✏️ Update
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </HospitalDashboardLayout>
  );
}

export default HospitalInventory;
