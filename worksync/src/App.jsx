import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Outlet
} from "react-router-dom";

import Login from "./Pages/Login";
import AdminDashboard from "./Pages/Admindashboard";
import DispatcherDashboard from "./Pages/DispatcherDashboard";
import TechnicianDashboard from "./Pages/TechnicianDashboard";
import CustomerDashboard from "./Pages/CustomerDashboard";
import CustomerCareDashboard from "./Pages/CustomerCareDashboard";

import Employees from "./Pages/Employees";
import Jobs from "./Pages/Jobs";
import Attendance from "./Pages/Attendance";
import Reports from "./Pages/Reports";
import Settings from "./Pages/Settings";

import { getAdminAuthorization } from "./services/adminAuth";

import "./App.css";

// Protected Admin Routes

function ProtectedAdminRoute() {

  const authorization = getAdminAuthorization();

  if (!authorization) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}

function App() {

  return (

    <BrowserRouter>

      <Routes>

        {/* Login */}

        <Route path="/" element={<Login />} />

        {/* Protected Admin Routes */}

        <Route element={<ProtectedAdminRoute />}>

          <Route
            path="/admin"
            element={<AdminDashboard />}
          />

          <Route
            path="/admin/employees"
            element={<Employees />}
          />

          <Route
            path="/admin/jobs"
            element={<Jobs />}
          />

          <Route
            path="/admin/attendance"
            element={<Attendance />}
          />

          <Route
            path="/admin/reports"
            element={<Reports />}
          />

          <Route
            path="/admin/settings"
            element={<Settings />}
          />

        </Route>

        {/* Dispatcher */}

        <Route
          path="/dispatcher"
          element={<DispatcherDashboard />}
        />

        {/* Technician */}

        <Route
          path="/technician"
          element={<TechnicianDashboard />}
        />

        {/* Customer Care */}

        <Route
          path="/customer-care"
          element={<CustomerCareDashboard />}
        />

        {/* Customer */}

        <Route
          path="/customer"
          element={<CustomerDashboard />}
        />

        {/* Customer Registration */}

        <Route
          path="/customer/register"
          element={
            <CustomerDashboard
              key="customer-register"
              initialPage="register"
            />
          }
        />

        {/* Invalid URL */}

        <Route
          path="*"
          element={<Navigate to="/" replace />}
        />

      </Routes>

    </BrowserRouter>

  );

}

export default App;