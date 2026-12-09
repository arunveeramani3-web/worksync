import { Link } from "react-router-dom";

import {
  LayoutDashboard,
  ClipboardList,
  UserCheck,
  Users,
  Activity,
  MapPin,
  CalendarDays,
  CircleCheck,
  BarChart3,
  CalendarCheck,
  UserRound,
  LogOut
} from "lucide-react";

function DispatcherSidebar({ activePage, setActivePage }) {

  const menus = [
    { name: "Dashboard", icon: LayoutDashboard },
    { name: "Job Queue", icon: ClipboardList },
    { name: "Job Assignment", icon: UserCheck },
    { name: "Technician Availability", icon: Users },
    { name: "Active Jobs", icon: Activity },
    { name: "Live Tracking", icon: MapPin },
    { name: "Service Schedule", icon: CalendarDays },
    { name: "Completed Jobs", icon: CircleCheck },
    { name: "My Performance", icon: BarChart3 },
    { name: "My Attendance", icon: CalendarCheck },
    { name: "My Profile", icon: UserRound }
  ];

  return (

    <aside className="dp-sidebar">

      <div className="dp-brand">

        <div className="dp-logo">W</div>

        <h2>WorkSync</h2>

      </div>

      <p className="dp-sidebar-title">
        DISPATCHER PORTAL
      </p>

      <nav className="dp-navigation">

        {menus.map((menu) => (

          <button
            type="button"
            key={menu.name}
            className={`dp-menu ${
              activePage === menu.name ? "active" : ""
            }`}
            aria-current={
              activePage === menu.name ? "page" : undefined
            }
            onClick={() => setActivePage(menu.name)}
          >

            <menu.icon size={18} />

            <span>{menu.name}</span>

          </button>

        ))}

        <Link to="/" className="dp-logout">

          <LogOut size={18} />

          <span>Logout</span>

        </Link>

      </nav>

      <div className="dp-sidebar-bottom">

        <div className="dp-portal-status">

          <span />

          Dispatcher Operations

        </div>

        <p>Field Service Coordinator</p>

        <small>WorkSync v1.0</small>

      </div>

    </aside>

  );

}

export default DispatcherSidebar;