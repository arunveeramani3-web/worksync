import { useRef } from "react";
import { NavLink, useNavigate } from "react-router-dom";

import {
  LayoutDashboard,
  Users,
  Briefcase,
  CalendarCheck,
  BarChart3,
  Settings,
  LogOut
} from "lucide-react";

import { clearAdminAuth } from "../services/adminAuth";

function AdminSidebar() {

  const navigate = useNavigate();

  const logoutDialog = useRef(null);

  // Open Confirmation Popup

  const handleLogout = (e) => {

    e.preventDefault();

    logoutDialog.current?.showModal();

  };

  // Cancel Logout

  const cancelLogout = () => {

    logoutDialog.current?.close();

  };

  // Confirm Logout

  const confirmLogout = () => {

    logoutDialog.current?.close();

    clearAdminAuth();

    navigate("/", { replace: true });

  };

  return (

    <>

      <div className="admin-sidebar">

        <div className="sidebar-brand">
          <div className="sidebar-logo">W</div>
          <h2>WorkSync</h2>
        </div>

        <p className="sidebar-title">MAIN MENU</p>

        <ul>

          <li>
            <NavLink to="/admin" end>
              <LayoutDashboard size={20} />
              Dashboard
            </NavLink>
          </li>

          <li>
            <NavLink to="/admin/employees">
              <Users size={20} />
              Employees
            </NavLink>
          </li>

          <li>
            <NavLink to="/admin/jobs">
              <Briefcase size={20} />
              Jobs Management
            </NavLink>
          </li>

          <li>
            <NavLink to="/admin/attendance">
              <CalendarCheck size={20} />
              Attendance
            </NavLink>
          </li>

          <li>
            <NavLink to="/admin/reports">
              <BarChart3 size={20} />
              Reports
            </NavLink>
          </li>

          <li>
            <NavLink to="/admin/settings">
              <Settings size={20} />
              Settings
            </NavLink>
          </li>

          <li>
            <NavLink
              to="/"
              className="logout-link"
              onClick={handleLogout}
            >
              <LogOut size={20} />
              Logout
            </NavLink>
          </li>

        </ul>

        <div className="sidebar-bottom">
          <p>Admin Panel</p>
          <p>WorkSync v1.0</p>
        </div>

      </div>

      {/* Logout Confirmation Popup */}

      <style>{`
        .ws-logout-dialog::backdrop {
          background: rgba(15, 23, 42, 0.65);
          backdrop-filter: blur(5px);
        }
      `}</style>

      <dialog
        ref={logoutDialog}
        className="ws-logout-dialog"
        aria-labelledby="logout-title"
        aria-describedby="logout-description"
        style={{
          position: "fixed",
          inset: 0,
          margin: "auto",
          width: "400px",
          maxWidth: "calc(100% - 32px)",
          padding: "30px",
          border: "1px solid #e2e8f0",
          borderRadius: "18px",
          background: "#ffffff",
          color: "#0f172a",
          textAlign: "center",
          boxShadow: "0 20px 60px rgba(0,0,0,0.25)"
        }}
      >

        <div
          style={{
            width: "65px",
            height: "65px",
            margin: "0 auto 20px",
            borderRadius: "50%",
            background: "#fee2e2",
            color: "#dc2626",
            display: "flex",
            alignItems: "center",
            justifyContent: "center"
          }}
        >
          <LogOut size={30} />
        </div>

        <h2
          id="logout-title"
          style={{
            fontSize: "23px",
            marginBottom: "12px",
            color: "#0f172a"
          }}
        >
          Confirm Logout
        </h2>

        <p
          id="logout-description"
          style={{
            fontSize: "15px",
            color: "#64748b",
            lineHeight: "1.7",
            marginBottom: "10px"
          }}
        >
          Are you sure you want to log out of WorkSync?
        </p>

        <p
          style={{
            fontSize: "13px",
            color: "#94a3b8",
            marginBottom: "28px"
          }}
        >
          You will need to sign in again to access
          the Admin Panel.
        </p>

        <div
          style={{
            display: "flex",
            gap: "12px"
          }}
        >

          <button
            type="button"
            onClick={cancelLogout}
            autoFocus
            style={{
              flex: 1,
              padding: "12px",
              border: "1px solid #cbd5e1",
              borderRadius: "9px",
              background: "#f8fafc",
              color: "#334155",
              fontSize: "14px",
              fontWeight: "600",
              cursor: "pointer"
            }}
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={confirmLogout}
            style={{
              flex: 1,
              padding: "12px",
              border: "none",
              borderRadius: "9px",
              background: "#dc2626",
              color: "#ffffff",
              fontSize: "14px",
              fontWeight: "600",
              cursor: "pointer"
            }}
          >
            Yes, Logout
          </button>

        </div>

      </dialog>

    </>

  );

}

export default AdminSidebar;