import { Link } from "react-router-dom";
import "./Dashboard.css";

function Dashboard() {
  return (
    <div className="dashboard">
      <aside className="sidebar">
        <h2>Admin Panel</h2>
        <ul>
          <li><Link to="/admin/donors">Donors</Link></li>
          <li><Link to="/admin/requests">Blood Requests</Link></li>
          <li><Link to="/admin/inventory">Inventory</Link></li>
          <li><Link to="/admin/hospitals">Hospitals</Link></li>
          <li><Link to="/admin/camps">Donation Camps</Link></li>
          <li><Link to="/admin/reports">Reports</Link></li>
          <li><Link to="/admin/hospital-approvals">Hospital Approvals</Link></li>
          <li><Link to="/admin/emergency-requests">Emergency Requests</Link></li>
          <li><Link to="/admin/admin-requests">Hospital Requests</Link></li>
        </ul>
      </aside>
      <main className="content">
        <h1>Welcome, Admin 👋</h1>
        <p>Select a module from the sidebar to manage the system.</p>
      </main>
    </div>
  );
}

export default Dashboard;
