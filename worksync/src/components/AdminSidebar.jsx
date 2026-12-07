
import { NavLink } from "react-router-dom";


import {
  LayoutDashboard,
  Users,
  Briefcase,
  CalendarCheck,
  BarChart3,
  Settings,
  LogOut
} from "lucide-react";

function AdminSidebar() {
  return (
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
          <NavLink to="/" className="logout-link">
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
  );
}

export default AdminSidebar;
