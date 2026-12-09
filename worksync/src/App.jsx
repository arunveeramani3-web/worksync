import { BrowserRouter, Routes, Route } from "react-router-dom";

import Login from "./Pages/Login";
import AdminDashboard from "./Pages/Admindashboard";
import DispatcherDashboard from "./Pages/DispatcherDashboard";
import TechnicianDashboard from "./Pages/TechnicianDashboard";
import CustomerDashboard from "./Pages/CustomerDashboard";

import Employees from "./Pages/Employees";
import Jobs from "./Pages/Jobs";
import Attendance from "./Pages/Attendance";
import Reports from "./Pages/Reports";
import Settings from "./Pages/Settings";
import CustomerCareDashboard from "./Pages/CustomerCareDashboard";


import "./App.css";

function App() {
  return (
    <BrowserRouter>

      <Routes>

        <Route path="/" element={<Login />} />

        <Route path="/admin" element={<AdminDashboard />} />

        <Route path="/admin/employees" element={<Employees />} />

        <Route path="/admin/jobs" element={<Jobs />} />

        <Route path="/admin/attendance" element={<Attendance />} />

        <Route path="/admin/reports" element={<Reports />} />

        <Route path="/admin/settings" element={<Settings />} />

        <Route path="/dispatcher" element={<DispatcherDashboard />} />

        <Route path="/technician" element={<TechnicianDashboard />} />
        <Route path="/customer-care" element={<CustomerCareDashboard />} />

      <Route path="/customer" element={<CustomerDashboard />} />

<Route
  path="/customer/register"
  element={<CustomerDashboard key="customer-register" initialPage="register" />}
/>

      </Routes>

    </BrowserRouter>
  );
}

export default App;