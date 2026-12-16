import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";

import AdminSidebar from "../components/AdminSidebar";

import {
  API_BASE_URL,
  getAdminAuthorization,
  clearAdminAuth
} from "../services/adminAuth";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip
} from "recharts";

import {
  Users,
  Briefcase,
  UserCheck,
  Clock,
  Bell,
  CalendarDays,
  ArrowUpRight,
  ArrowRight,
  IndianRupee,
  Receipt,
  TrendingUp,
  FileText,
  AlertTriangle,
  Settings,
  ChevronRight,
  CheckCircle,
  ShieldCheck
} from "lucide-react";

const jobs = {
  completed: 0,
  inProgress: 0,
  unassigned: 0,
  overdue: 0,
  repeat: 0
};

const finance = {
  revenue: 0,
  equipment: 0,
  travel: 0,
  operating: 0
};

const attendanceData = [];

const jobData = [
  {
    name: "Completed",
    value: jobs.completed,
    color: "#2563eb"
  },
  {
    name: "In Progress",
    value: jobs.inProgress,
    color: "#0d9488"
  },
  {
    name: "Unassigned",
    value: jobs.unassigned,
    color: "#d97706"
  }
];

const recentJobs = [];

const managementAlerts = [];

const quickActions = [
  {
    title: "Employees",
    description: "Manage workforce",
    icon: Users,
    path: "/admin/employees"
  },
  {
    title: "Jobs Management",
    description: "Manage service requests",
    icon: Briefcase,
    path: "/admin/jobs"
  },
  {
    title: "Attendance",
    description: "Monitor employee attendance",
    icon: CalendarDays,
    path: "/admin/attendance"
  },
  {
    title: "Business Reports",
    description: "Review business performance",
    icon: FileText,
    path: "/admin/reports"
  }
];

function formatMoney(value) {
  return `₹${value.toLocaleString("en-IN")}`;
}

function AdminDashboard() {

  const navigate = useNavigate();

  const [showNotifications, setShowNotifications] =
    useState(false);

  const [employeeCount, setEmployeeCount] =
    useState(null);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const [reload, setReload] =
    useState(0);

  // Fetch Employee Count From Backend

  useEffect(() => {

    const controller = new AbortController();

    const fetchEmployeeCount = async () => {

      setLoading(true);
      setError("");

      try {

        const authorization = getAdminAuthorization();

        if (!authorization) {

          navigate("/", { replace: true });
          return;

        }

        const response = await fetch(
          `${API_BASE_URL}/employees/count`,
          {
            method: "GET",

            headers: {
              Authorization: authorization,
              Accept: "application/json"
            },

            credentials: "omit",
            cache: "no-store",
            signal: controller.signal
          }
        );

        if (controller.signal.aborted) return;

        if (response.status === 401) {

          clearAdminAuth();

          navigate("/", { replace: true });

          return;

        }

        if (response.status === 403) {

          throw new Error("Access denied");

        }

        if (!response.ok) {

          throw new Error(
            "Unable to retrieve employee count"
          );

        }

        const count = await response.json();

        if (controller.signal.aborted) return;

        if (
          typeof count !== "number" ||
          !Number.isInteger(count) ||
          count < 0
        ) {

          throw new Error("Invalid employee count");

        }

        setEmployeeCount(count);

      } catch (exception) {

        if (controller.signal.aborted) return;

        setEmployeeCount(null);

        setError(
          exception.message ||
          "Unable to connect to server"
        );

      } finally {

        if (!controller.signal.aborted) {

          setLoading(false);

        }

      }

    };

    fetchEmployeeCount();

    return () => controller.abort();

  }, [navigate, reload]);

  const workforce = {
    total: employeeCount,
    present: 0,
    absent: 0,
    leave: 0
  };

  const totalJobs =
    jobs.completed +
    jobs.inProgress +
    jobs.unassigned;

  const totalExpenses =
    finance.equipment +
    finance.travel +
    finance.operating;

  const estimatedProfit =
    finance.revenue - totalExpenses;

  const currentDate = new Date().toLocaleDateString(
    "en-IN",
    {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric"
    }
  );

  const currentMonth = new Date().toLocaleDateString(
    "en-IN",
    {
      month: "long",
      year: "numeric"
    }
  );

  const statistics = [
    {
      title: "Total Employees",

      value: loading
        ? "..."
        : error
          ? "—"
          : workforce.total ?? "—",

      description: loading
        ? "Loading workforce..."
        : error
          ? "Unable to load employee count"
          : "Registered workforce",

      icon: Users,
      color: "blue",
      path: "/admin/employees"
    },
    {
      title: "Active Jobs",
      value: jobs.inProgress,
      description: "Currently in progress",
      icon: Briefcase,
      color: "orange",
      path: "/admin/jobs"
    },
    {
      title: "Present Today",
      value: workforce.present,
      description: "Attendance integration pending",
      icon: UserCheck,
      color: "green",
      path: "/admin/attendance"
    },
    {
      title: "Unassigned Jobs",
      value: jobs.unassigned,
      description: "Awaiting technician allocation",
      icon: Clock,
      color: "red",
      path: "/admin/jobs"
    }
  ];

  return (

    <div className="admin-layout">

      <AdminSidebar />

      <main className="admin-content executive-dashboard">

        <header className="ad-header">

          <div>

            <div className="ad-breadcrumb">
              Administration / Overview
            </div>

            <h1>Executive Dashboard</h1>

            <p>
              Monitor your company operations and
              business performance.
            </p>

          </div>

          <div className="ad-header-actions">

            <div className="ad-notification-wrapper">

              <button
                type="button"
                className="ad-notification-btn"
                aria-label="Management notifications"
                aria-expanded={showNotifications}
                onClick={() =>
                  setShowNotifications(prev => !prev)
                }
              >

                <Bell size={21} />

                {managementAlerts.length > 0 && (

                  <span className="ad-notification-dot" />

                )}

              </button>

              {showNotifications && (

                <div className="ad-notification-panel">

                  <div className="ad-notification-header">

                    <h3>Notifications</h3>

                    <span>
                      {managementAlerts.length} alerts
                    </span>

                  </div>

                  {managementAlerts.length === 0 && (

                    <p style={{ padding: "15px" }}>
                      No new notifications.
                    </p>

                  )}

                  {managementAlerts.map(alert => (

                    <Link
                      key={alert.title}
                      to={alert.path}
                      className="ad-notification-item"
                      onClick={() =>
                        setShowNotifications(false)
                      }
                    >

                      <div
                        className={`ad-alert-icon ${alert.color}`}
                      >
                        <alert.icon size={17} />
                      </div>

                      <div>

                        <strong>{alert.title}</strong>

                        <p>{alert.description}</p>

                      </div>

                    </Link>

                  ))}

                </div>

              )}

            </div>

            <Link
              to="/admin/settings"
              className="ad-profile"
            >

              <div className="ad-avatar">A</div>

              <div className="ad-profile-details">

                <strong>Admin</strong>

                <span>Administrator</span>

              </div>

              <ChevronRight size={16} />

            </Link>

          </div>

        </header>

        <section className="ad-welcome">

          <div className="ad-welcome-content">

            <span className="ad-welcome-label">
              WORKSYNC MANAGEMENT
            </span>

            <h2>Welcome back, Admin.</h2>

            <p>
              Your workforce. Your operations. Your business.
              <br />
              Everything you need to make better decisions.
            </p>

            <div className="ad-welcome-date">

              <CalendarDays size={16} />

              {currentDate}

            </div>

          </div>

          <div className="ad-welcome-side">

            <ShieldCheck size={45} strokeWidth={1.4} />

            <span>Administration Portal</span>

            <small>Business Overview</small>

          </div>

        </section>

        {error && (

          <div
            role="alert"
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: "12px",
              padding: "15px",
              marginBottom: "18px",
              background: "#fef2f2",
              border: "1px solid #fecaca",
              borderRadius: "10px",
              color: "#b91c1c"
            }}
          >

            <span>
              Employee count: {error}
            </span>

            <button
              type="button"
              onClick={() =>
                setReload(prev => prev + 1)
              }
              disabled={loading}
              style={{
                border: "none",
                padding: "8px 15px",
                background: "#dc2626",
                color: "#ffffff",
                borderRadius: "6px",
                cursor: "pointer"
              }}
            >
              Retry
            </button>

          </div>

        )}

        <div className="ad-stat-grid">

          {statistics.map(item => (

            <Link
              key={item.title}
              to={item.path}
              className="ad-stat-card"
            >

              <div className="ad-stat-top">

                <span>{item.title}</span>

                <div
                  className={`ad-stat-icon ${item.color}`}
                >

                  <item.icon size={21} />

                </div>

              </div>

              <h2>{item.value}</h2>

              <div className="ad-stat-bottom">

                <p>{item.description}</p>

                <ArrowUpRight size={15} />

              </div>

            </Link>

          ))}

        </div>

        <section className="ad-panel ad-finance-panel">

          <div className="ad-panel-header">

            <div>

              <h3>Financial Overview</h3>

              <p>
                Service earnings and expenses · {currentMonth}
              </p>

            </div>

            <Link
              to="/admin/reports"
              className="ad-text-link"
            >

              View Reports

              <ArrowRight size={15} />

            </Link>

          </div>

          <div className="ad-finance-grid">

            <div className="ad-finance-item">

              <div className="ad-finance-label">

                <IndianRupee size={19} />

                Service Revenue

              </div>

              <h2>{formatMoney(finance.revenue)}</h2>

              <p>Completed service earnings</p>

            </div>

            <div className="ad-finance-item">

              <div className="ad-finance-label">

                <Receipt size={19} />

                Total Expenses

              </div>

              <h2>{formatMoney(totalExpenses)}</h2>

              <p>Service and operating expenses</p>

            </div>

            <div className="ad-finance-item ad-profit">

              <div className="ad-finance-label">

                <TrendingUp size={19} />

                Estimated Profit

              </div>

              <h2>{formatMoney(estimatedProfit)}</h2>

              <p>Estimated earnings before tax</p>

            </div>

          </div>

        </section>

        <div className="ad-charts-grid">

          <section className="ad-panel">

            <div className="ad-panel-header">

              <div>

                <h3>Weekly Attendance</h3>

                <p>Working-week attendance</p>

              </div>

              <Link
                to="/admin/attendance"
                className="ad-text-link"
              >

                Details

                <ArrowUpRight size={15} />

              </Link>

            </div>

            <div className="ad-attendance-chart">

              <ResponsiveContainer
                width="100%"
                height={190}
              >

                <BarChart
                  data={attendanceData}
                  margin={{
                    top: 5,
                    right: 5,
                    left: -15,
                    bottom: 0
                  }}
                >

                  <CartesianGrid
                    vertical={false}
                    stroke="#e2e8f0"
                    strokeDasharray="4 4"
                  />

                  <XAxis
                    dataKey="day"
                    axisLine={false}
                    tickLine={false}
                    tick={{
                      fontSize: 11,
                      fill: "#64748b"
                    }}
                  />

                  <YAxis
                    domain={[
                      0,
                      Math.max(1, workforce.total ?? 0)
                    ]}
                    allowDecimals={false}
                    axisLine={false}
                    tickLine={false}
                    tick={{
                      fontSize: 11,
                      fill: "#64748b"
                    }}
                  />

                  <Tooltip
                    cursor={{ fill: "#f1f5f9" }}
                    contentStyle={{
                      borderRadius: "8px",
                      border: "1px solid #e2e8f0",
                      fontSize: "12px"
                    }}
                  />

                  <Bar
                    dataKey="present"
                    name="Present Employees"
                    fill="#2563eb"
                    radius={[5, 5, 0, 0]}
                    maxBarSize={38}
                  />

                </BarChart>

              </ResponsiveContainer>

            </div>

            <div className="ad-attendance-summary">

              <div>

                <span className="ad-small-dot green" />

                Present

                <strong>{workforce.present}</strong>

              </div>

              <div>

                <span className="ad-small-dot red" />

                Absent

                <strong>{workforce.absent}</strong>

              </div>

              <div>

                <span className="ad-small-dot orange" />

                On Leave

                <strong>{workforce.leave}</strong>

              </div>

            </div>

          </section>

          <section className="ad-panel">

            <div className="ad-panel-header">

              <div>

                <h3>Service Operations</h3>

                <p>Overall job distribution</p>

              </div>

              <Link
                to="/admin/jobs"
                className="ad-text-link"
              >

                Details

                <ArrowUpRight size={15} />

              </Link>

            </div>

            <div className="ad-job-chart-layout">

              <div className="ad-donut">

                <ResponsiveContainer
                  width="100%"
                  height={190}
                >

                  <PieChart>

                    <Pie
                      data={jobData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={54}
                      outerRadius={74}
                      paddingAngle={3}
                      stroke="none"
                    >

                      {jobData.map(item => (

                        <Cell
                          key={item.name}
                          fill={item.color}
                        />

                      ))}

                    </Pie>

                    <Tooltip />

                  </PieChart>

                </ResponsiveContainer>

                <div className="ad-donut-center">

                  <strong>{totalJobs}</strong>

                  <span>Total Jobs</span>

                </div>

              </div>

              <div className="ad-job-legend">

                {jobData.map(item => (

                  <div
                    className="ad-legend-item"
                    key={item.name}
                  >

                    <div
                      className="ad-legend-dot"
                      style={{
                        backgroundColor: item.color
                      }}
                    />

                    <span>{item.name}</span>

                    <strong>{item.value}</strong>

                  </div>

                ))}

              </div>

            </div>

            <div className="ad-completion-summary">

              <CheckCircle size={17} />

              <span>Job completion rate</span>

              <strong>

                {totalJobs
                  ? Math.round(
                      (jobs.completed / totalJobs) * 100
                    )
                  : 0}%

              </strong>

            </div>

          </section>

        </div>

        <section className="ad-panel ad-recent-jobs">

          <div className="ad-panel-header">

            <div>

              <h3>Recent Service Requests</h3>

              <p>
                Monitor recently registered complaints.
              </p>

            </div>

            <Link
              to="/admin/jobs"
              className="ad-secondary-btn"
            >

              View All Jobs

              <ArrowRight size={16} />

            </Link>

          </div>

          <div className="ad-table-wrapper">

            <table className="ad-table">

              <thead>

                <tr>

                  <th>Ticket ID</th>

                  <th>Customer / Service</th>

                  <th>Area</th>

                  <th>Technician</th>

                  <th>Status</th>

                </tr>

              </thead>

              <tbody>

                {recentJobs.length === 0 && (

                  <tr>

                    <td colSpan={5}>
                      No service jobs recorded.
                    </td>

                  </tr>

                )}

                {recentJobs.map(job => (

                  <tr key={job.id}>

                    <td className="ad-ticket-id">
                      {job.id}
                    </td>

                    <td>

                      <div className="ad-customer-cell">

                        <div className="ad-customer-avatar">

                          {job.customer.charAt(0)}

                        </div>

                        <div>

                          <strong>{job.service}</strong>

                          <span>{job.customer}</span>

                        </div>

                      </div>

                    </td>

                    <td>{job.area}</td>

                    <td>{job.technician}</td>

                    <td>

                      <span
                        className={`ad-job-status ${job.status
                          .toLowerCase()
                          .replaceAll(" ", "-")}`}
                      >

                        <span />

                        {job.status}

                      </span>

                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

        </section>

        <div className="ad-bottom-grid">

          <section className="ad-panel">

            <div className="ad-panel-header">

              <div>

                <h3>Management Attention</h3>

                <p>Important items requiring review.</p>

              </div>

              <AlertTriangle
                size={20}
                className="ad-muted-icon"
              />

            </div>

            <div className="ad-alert-list">

              {managementAlerts.length === 0 && (

                <p>No alerts to review.</p>

              )}

              {managementAlerts.map(alert => (

                <Link
                  key={alert.title}
                  to={alert.path}
                  className="ad-alert-row"
                >

                  <div
                    className={`ad-alert-icon ${alert.color}`}
                  >

                    <alert.icon size={20} />

                  </div>

                  <div className="ad-alert-content">

                    <strong>{alert.title}</strong>

                    <p>{alert.description}</p>

                  </div>

                  <ChevronRight size={16} />

                </Link>

              ))}

            </div>

          </section>

          <section className="ad-panel">

            <div className="ad-panel-header">

              <div>

                <h3>Quick Access</h3>

                <p>
                  Manage your daily business operations.
                </p>

              </div>

              <Settings
                size={20}
                className="ad-muted-icon"
              />

            </div>

            <div className="ad-quick-grid">

              {quickActions.map(action => (

                <Link
                  key={action.title}
                  to={action.path}
                  className="ad-quick-card"
                >

                  <div className="ad-quick-icon">

                    <action.icon size={21} />

                  </div>

                  <strong>{action.title}</strong>

                  <span>{action.description}</span>

                  <ArrowUpRight
                    size={15}
                    className="ad-quick-arrow"
                  />

                </Link>

              ))}

            </div>

          </section>

        </div>

        <footer className="ad-dashboard-footer">

          <span>
            © {new Date().getFullYear()} WorkSync Enterprise
          </span>

          <span>
            Administration Portal
          </span>

        </footer>

      </main>

    </div>

  );

}

export default AdminDashboard;