import { Link } from "react-router-dom";

import {
  LayoutDashboard,
  ClipboardList,
  Briefcase,
  Wrench,
  CalendarDays,
  Package,
  History,
  ChartColumn,
  CalendarCheck,
  UserRound,
  LogOut
} from "lucide-react";

const menus = [
  { name: "Dashboard", icon: LayoutDashboard },
  { name: "New Assignments", icon: ClipboardList },
  { name: "My Jobs", icon: Briefcase },
  { name: "Field Service", icon: Wrench },
  { name: "Service Schedule", icon: CalendarDays },
  { name: "Equipment & Materials", icon: Package },
  { name: "Service History", icon: History },
  { name: "My Performance", icon: ChartColumn },
  { name: "My Attendance", icon: CalendarCheck },
  { name: "My Profile", icon: UserRound }
];

function TechnicianSidebar({
  activePage,
  setActivePage
}) {

  return (
    <aside className="tc-sidebar">

      <div className="tc-brand">
        <div className="tc-logo">W</div>
        <h2>WorkSync</h2>
      </div>

      <p className="tc-menu-title">
        MAIN MENU
      </p>

      <nav className="tc-navigation">

        {menus.map((menu) => (
          <button
            type="button"
            key={menu.name}
            className={`tc-menu ${
              activePage === menu.name ? "active" : ""
            }`}
            aria-current={
              activePage === menu.name ? "page" : undefined
            }
            onClick={() => setActivePage(menu.name)}
          >
            <menu.icon size={19} />
            <span>{menu.name}</span>
          </button>
        ))}

        <Link to="/" className="tc-logout">
          <LogOut size={19} />
          <span>Logout</span>
        </Link>

      </nav>

      <div className="tc-sidebar-footer">
        <p>Technician Panel</p>
        <small>WorkSync v1.0</small>
      </div>

    </aside>
  );
}

export default TechnicianSidebar;