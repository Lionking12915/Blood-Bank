import React, { useEffect, useState } from "react";
import API from "../../api/axios";

function HospitalApproval() {
  const [hospitals, setHospitals] = useState([]);

  // Fetch hospitals
  const fetchHospitals = async () => {
    try {
      const res = await API.get("admin/hospitals/");
      setHospitals(res.data);
    } catch (err) {
      console.error("Error fetching hospitals:", err);
    }
  };

  // Approve hospital
  const handleApprove = async (id) => {
    try {
      await API.patch(`hospitals/${id}/approve/`);
      fetchHospitals(); 
    } catch (err) {
      console.error("Error approving hospital:", err);
    }
  };

  // Reject hospital
  const handleReject = async (id) => {
    try {
      await API.patch(`hospitals/${id}/reject/`);
      fetchHospitals();
    } catch (err) {
      console.error("Error rejecting hospital:", err);
    }
  };

  useEffect(() => {
    fetchHospitals();
  }, []);

  return (
    <div className="p-6">
      <h2 className="text-xl font-bold mb-4">🏥 Hospital Approvals</h2>
      <table className="w-full border-collapse border border-gray-400">
        <thead>
          <tr className="bg-gray-200">
            <th className="border border-gray-400 p-2">ID</th>
            <th className="border border-gray-400 p-2">Hospital Name</th>
            <th className="border border-gray-400 p-2">Location</th>
            <th className="border border-gray-400 p-2">Contact</th>
            <th className="border border-gray-400 p-2">Status</th>
            <th className="border border-gray-400 p-2">Actions</th>
          </tr>
        </thead>
        <tbody>
          {hospitals.map((hosp) => (
            <tr key={hosp.id}>
              <td className="border border-gray-400 p-2">{hosp.id}</td>
              <td className="border border-gray-400 p-2">{hosp.name}</td>
              <td className="border border-gray-400 p-2">{hosp.location}</td>
              <td className="border border-gray-400 p-2">{hosp.contact}</td>
              <td className="border border-gray-400 p-2">
                {hosp.approved ? "✅ Approved" : "❌ Pending"}
              </td>
              <td className="border border-gray-400 p-2 space-x-2">
                {!hosp.approved && (
                  <>
                    <button
                      onClick={() => handleApprove(hosp.id)}
                      className="bg-green-500 text-white px-3 py-1 rounded"
                    >
                      Approve
                    </button>
                    <button
                      onClick={() => handleReject(hosp.id)}
                      className="bg-red-500 text-white px-3 py-1 rounded"
                    >
                      Reject
                    </button>
                  </>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default HospitalApproval;
