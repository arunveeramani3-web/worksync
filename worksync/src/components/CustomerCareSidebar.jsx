import { Link } from "react-router-dom";

import {
  LayoutDashboard,
  ClipboardPlus,
  Users,
  Search,
  PhoneCall,
  BarChart3,
  CalendarCheck,
  UserRound,
  LogOut
} from "lucide-react";

function CustomerCareSidebar({
  activePage,
  setActivePage
}) {

  const menus = [

    {
      name: "Dashboard",
      icon: LayoutDashboard
    },

    {
      name: "New Complaint",
      icon: ClipboardPlus
    },

    {
      name: "Customers",
      icon: Users
    },

    {
      name: "Complaint Tracking",
      icon: Search
    },

    {
      name: "Follow-ups",
      icon: PhoneCall
    },

    {
      name: "My Performance",
      icon: BarChart3
    },

    {
      name: "My Attendance",
      icon: CalendarCheck
    },

    {
      name: "My Profile",
      icon: UserRound
    }

  ];

  return (

    <aside className="cc-sidebar">

      <div className="cc-brand">

        <div className="cc-logo">W</div>

        <h2>WorkSync</h2>

      </div>

      <p className="cc-sidebar-title">

        CUSTOMER CARE

      </p>

      <nav className="cc-navigation">

        {menus.map((menu) => (

          <button
            type="button"
            key={menu.name}
            className={`cc-menu ${
              activePage === menu.name
                ? "active"
                : ""
            }`}
            aria-current={
              activePage === menu.name
                ? "page"
                : undefined
            }
            onClick={() =>
              setActivePage(menu.name)
            }
          >

            <menu.icon size={18} />

            <span>{menu.name}</span>

          </button>

        ))}

        <Link to="/" className="cc-logout">

          <LogOut size={18} />

          <span>Logout</span>

        </Link>

      </nav>

      <div className="cc-sidebar-bottom">

        <div className="cc-agent-status">

          <span />

          Customer Care Portal

        </div>

        <p>Support Agent</p>

        <small>WorkSync v1.0</small>

      </div>

    </aside>

  );

}

export default CustomerCareSidebar;