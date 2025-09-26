import { BrowserRouter as Router, Routes, Route, Link } from "react-router-dom";
import Home from "./pages/Home";
import "bootstrap/dist/css/bootstrap.min.css";
// import Corousel from "./components/Carousel";

//  Admin Pages --
import Dashboard from "./pages/admin/Dashboard";
import Donors from "./pages/admin/Donors";
import Requests from "./pages/admin/Requests";
import Inventory from "./pages/admin/Inventory";
import Hospitals from "./pages/admin/Hospitals";
import Camps from "./pages/admin/Camps";
import Reports from "./pages/admin/Reports";
import HospitalApproval from "./pages/admin/HospitalApproval";
import EmergencyRequestsAdmin from "./pages/admin/EmergencyRequestsAdmin";
import AdminHospitalRequests from "./pages/admin/AdminHospitalRequests";


// ---- Inventory Sub-Pages --
import StockTransfer from "./pages/admin/inventory/StockTransfer";
import ExpiryAlerts from "./pages/admin/inventory/ExpiryAlerts";
import CompatibilityCheck from "./pages/admin/inventory/CompatibilityCheck";
import LowStockAlerts from "./pages/admin/inventory/LowStockAlerts";
// import InventoryBlood from "./pages/admin/inventory/InventoryBlood";


// ----- Auth --------
import Register from "./pages/Register";
import Login from "./pages/Login";

// ------ Donor Pages -----
import DonorDashboard from "./pages/donor/Dashboard";
import EligibilityCheck from "./pages/donor/EligibilityCheck";
import ScheduleDonation from "./pages/donor/ScheduleDonation";
import DonationHistory from "./pages/donor/DonationHistory";
import Rewards from "./pages/donor/Rewards";

// -------- Hospital Pages ----
import HospitalDashboard from "./pages/hospital/HospitalDashboard";
import BloodSupply from "./pages/hospital/BloodSupply";
import EmergencyRequests from "./pages/hospital/EmergencyRequests";
import PatientRecords from "./pages/hospital/PatientRecords";
import EmergencyFulfillment from "./pages/hospital/EmergencyFulfillment";
import HospitalInventory from "./pages/hospital/HospitalInventory";
import HospitalRequestDashboard from "./pages/hospital/HospitalRequestDashboard";
import HospitalBloodRequestForm from "./pages/hospital/HospitalBloodRequestForm";
import HospitalMyRequests from "./pages/hospital/HospitalMyRequests";
import HospitalCheckAvailability from "./pages/hospital/HospitalCheckAvailability";
import HospitalCompatibleDonors from "./pages/hospital/HospitalCompatibleDonors";

// -------- Request Pages --------
import RequestDashboard from "./pages/requests/RequestDashboard";
import BloodRequestForm from "./pages/requests/BloodRequestForm";
import MyRequests from "./pages/requests/MyRequests";
import CheckAvailability from "./pages/requests/CheckAvailability";
import CompatibleDonors from "./pages/requests/CompatibleDonors";

function App() {
  return (
    <Router>
      <nav style={{ padding: "10px", background: "#222" }}>
        <Link to="/register" style={{ color: "white", marginRight: "10px" }}>
          Register
        </Link>
        <Link to="/login" style={{ color: "white" }}>
          Login
        </Link>
      </nav>

      <Routes>
        <Route path="/" element={<Home />} />
        {/* <Route path="/carousel" element={<Corousel />} /> */}

        {/* ---------- Auth ---------- */}
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />

        {/* -- Admin Module ----- */}
        <Route path="/admin/dashboard" element={<Dashboard />} />
        <Route path="/admin/donors" element={<Donors />} />
        <Route path="/admin/requests" element={<Requests />} />
        <Route path="/admin/inventory" element={<Inventory />} />
        <Route path="/admin/hospitals" element={<Hospitals />} />
        <Route path="/admin/camps" element={<Camps />} />
        <Route path="/admin/reports" element={<Reports />} />
        <Route path="/admin/hospital-approvals" element={<HospitalApproval />} />
        <Route path="/admin/emergency-requests" element={<EmergencyRequestsAdmin />} />
        <Route path="/admin/admin-requests" element={<AdminHospitalRequests />} />

        {/* -- Inventory Sub-Routes ----- */}
        {/* <Route path="/admin/inventory/Inventory" element={<InventoryBlood />} /> */}
        <Route path="/admin/inventory/transfer" element={<StockTransfer />} />
        <Route path="/admin/inventory/expiry" element={<ExpiryAlerts />} />
        <Route path="/admin/inventory/compatibility" element={<CompatibilityCheck />} />
        <Route path="/admin/inventory/low-stock" element={<LowStockAlerts />} />

        {/* -------- Donor Module------ */}
        <Route path="/donor/dashboard" element={<DonorDashboard />} />
        <Route path="/donor/eligibility" element={<EligibilityCheck />} />
        <Route path="/donor/schedule" element={<ScheduleDonation />} />
        <Route path="/donor/history" element={<DonationHistory />} />
        <Route path="/donor/rewards" element={<Rewards />} />

        {/* ------- Hospital Module ------ */}
        <Route path="/hospital/dashboard" element={<HospitalDashboard />} />
        <Route path="/hospital/supply" element={<BloodSupply />} />
        <Route path="/hospital/emergency" element={<EmergencyRequests />} />
        <Route path="/hospital/patients" element={<PatientRecords />} />
        <Route path="/hospital/fulfillment" element={<EmergencyFulfillment />} />
        <Route path="/hospital/inventory" element={<HospitalInventory />} />
        <Route path="/hospital/request-form" element={<HospitalBloodRequestForm />} />
        <Route path="/hospital/my-requests" element={<HospitalMyRequests />} />
        <Route path="/hospital/check-availability" element={<HospitalCheckAvailability />} />
        <Route path="/hospital/compatible-donors" element={<HospitalCompatibleDonors />} />
        <Route path="/hospital/requests/dashboard" element={<HospitalRequestDashboard />} />
        {/* ------- Request Module -------- */}
        <Route path="/requests/dashboard" element={<RequestDashboard />} />
        <Route path="/requests/new" element={<BloodRequestForm />} />
        <Route path="/requests/my" element={<MyRequests />} />
        <Route path="/requests/check" element={<CheckAvailability />} />
        <Route path="/requests/donors" element={<CompatibleDonors />} />
      </Routes>
    </Router>
  );
}

export default App;
