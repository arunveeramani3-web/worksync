import { useState, useEffect } from "react";
import AdminSidebar from "../components/AdminSidebar";

import {
  Users,
  UserCheck,
  UserX,
  Clock,
  CalendarDays,
  TrendingUp,
  Search,
  Download,
  RefreshCw,
  Eye,
  X,
  MapPin,
  CalendarCheck,
  Timer,
  ShieldCheck,
  ChevronLeft,
  ChevronRight
} from "lucide-react";

// ==========================================
// EMPLOYEE DATA - DEMO
// ==========================================

const employees = [
  { id: "EMP-001", name: "Kumar", department: "Network" },
  { id: "EMP-002", name: "Ravi", department: "Hardware" },
  { id: "EMP-003", name: "Prakash", department: "Software" },
  { id: "EMP-004", name: "Vijay", department: "Electrical" },
  { id: "EMP-005", name: "Suresh", department: "Network" },
  { id: "EMP-006", name: "Rajesh", department: "Hardware" },
  { id: "EMP-007", name: "Dinesh", department: "Network" },
  { id: "EMP-008", name: "Santhosh", department: "Hardware" }
];

// ==========================================
// ATTENDANCE POLICY
// ==========================================

const SHIFT_START = "09:00";
const SHIFT_END = "18:00";
const BREAK_MINUTES = 60;
const GRACE_MINUTES = 15;
const STANDARD_WORK_MINUTES = 480;
const ATTENDANCE_TARGET = 95;

// ==========================================
// DATE AND TIME FUNCTIONS
// ==========================================

function getDate(offset = 0) {
  const date = new Date();

  date.setDate(date.getDate() + offset);

  return (
    date.getFullYear() +
    "-" +
    String(date.getMonth() + 1).padStart(2, "0") +
    "-" +
    String(date.getDate()).padStart(2, "0")
  );
}

const today = getDate();

function toMinutes(time) {
  if (!time) return 0;

  const [hours, minutes] = time.split(":").map(Number);

  return hours * 60 + minutes;
}

function formatDuration(minutes) {
  const value = Math.max(0, Math.round(minutes));

  return `${Math.floor(value / 60)}h ${value % 60}m`;
}

function formatTime(time) {
  if (!time) return "—";

  const [hours, minutes] = time.split(":").map(Number);

  return `${hours % 12 || 12}:${String(minutes).padStart(
    2,
    "0"
  )} ${hours >= 12 ? "PM" : "AM"}`;
}

function formatDate(date) {
  return new Date(`${date}T12:00:00`).toLocaleDateString(
    "en-IN",
    {
      day: "2-digit",
      month: "short",
      year: "numeric"
    }
  );
}

// ==========================================
// AUTOMATIC ATTENDANCE CALCULATIONS
// ==========================================

function calculateWorkingMinutes(record) {
  if (!record.checkIn || !record.checkOut) return 0;

  return Math.max(
    0,
    toMinutes(record.checkOut) -
      toMinutes(record.checkIn) -
      BREAK_MINUTES
  );
}

function calculateLateMinutes(record) {
  if (!record.checkIn) return 0;

  const delay =
    toMinutes(record.checkIn) - toMinutes(SHIFT_START);

  return delay > GRACE_MINUTES ? delay : 0;
}

function calculateOvertime(record) {
  if (!record.checkIn || !record.checkOut) return 0;

  return Math.max(
    0,
    calculateWorkingMinutes(record) -
      STANDARD_WORK_MINUTES
  );
}

function calculateStatus(record) {
  if (record.onLeave) return "On Leave";

  if (!record.checkIn) return "Absent";

  if (calculateLateMinutes(record) > 0) return "Late";

  return "Present";
}

function workingHours(record) {
  if (!record.checkIn || !record.checkOut) return "—";

  return formatDuration(
    calculateWorkingMinutes(record)
  );
}

function isPresent(record) {
  return (
    record.status === "Present" ||
    record.status === "Late"
  );
}

function statusClass(status) {
  return status.toLowerCase().replaceAll(" ", "-");
}

function getInitials(name) {
  return name.slice(0, 2).toUpperCase();
}

// ==========================================
// SAMPLE ATTENDANCE AND LEAVE DATA
// ==========================================

const patterns = [
  {
    checkIn: "09:00",
    checkOut: "18:00"
  },
  {
    checkIn: "09:35",
    checkOut: "18:15"
  },
  {
    checkIn: "",
    checkOut: ""
  },
  {
    checkIn: "",
    checkOut: "",
    onLeave: true,
    leaveType: "Casual Leave",
    leaveReason: "Personal family commitments.",
    leaveApproval: "Approved",
    approvedBy: "Admin"
  },
  {
    checkIn: "08:55",
    checkOut: "18:30"
  },
  {
    checkIn: "09:10",
    checkOut: "18:00"
  },
  {
    checkIn: "09:25",
    checkOut: "18:20"
  },
  {
    checkIn: "09:00",
    checkOut: "18:45"
  },
  {
    checkIn: "",
    checkOut: "",
    onLeave: true,
    leaveType: "Sick Leave",
    leaveReason: "Medical consultation and rest.",
    leaveApproval: "Approved",
    approvedBy: "Admin"
  },
  {
    checkIn: "08:50",
    checkOut: "18:10"
  },
  {
    checkIn: "09:05",
    checkOut: "18:25"
  },
  {
    checkIn: "",
    checkOut: ""
  }
];

// Generate 90 days of demo attendance

const attendanceRecords = Array.from(
  { length: 90 },
  (_, dayIndex) =>
    employees.map((employee, index) => {
      const pattern =
        patterns[
          (index + dayIndex) % patterns.length
        ];

      const date = getDate(-dayIndex);

      const record = {
        ...employee,
        ...pattern,
        date,
        recordId: `${employee.id}-${date}`,
        location: "Coimbatore",
        shift: "General Shift",
        leaveFrom: pattern.onLeave ? date : "",
        leaveTo: pattern.onLeave ? date : "",
        leaveDays: pattern.onLeave ? 1 : 0
      };

      return {
        ...record,
        status: calculateStatus(record)
      };
    })
).flat();

// ==========================================
// MAIN ATTENDANCE COMPONENT
// ==========================================

function Attendance() {
  const [viewMode, setViewMode] = useState("daily");

  const [selectedDate, setSelectedDate] =
    useState(today);

  const [selectedMonth, setSelectedMonth] =
    useState(today.slice(0, 7));

  const [search, setSearch] = useState("");
  const [department, setDepartment] = useState("All");
  const [status, setStatus] = useState("All");

  const [selectedRecord, setSelectedRecord] =
    useState(null);

  const [currentPage, setCurrentPage] = useState(1);

  const pageSize = 10;

  // Close popup using Escape key

  useEffect(() => {
    if (!selectedRecord) return;

    function handleEscape(event) {
      if (event.key === "Escape") {
        setSelectedRecord(null);
      }
    }

    document.addEventListener("keydown", handleEscape);

    const previousOverflow =
      document.body.style.overflow;

    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener(
        "keydown",
        handleEscape
      );

      document.body.style.overflow = previousOverflow;
    };
  }, [selectedRecord]);

  const departments = [
    ...new Set(
      employees.map((employee) => employee.department)
    )
  ];

  // ==========================================
  // DAILY AND MONTHLY ATTENDANCE
  // ==========================================

  const periodRecords = attendanceRecords.filter(
    (record) =>
      viewMode === "daily"
        ? record.date === selectedDate
        : record.date.startsWith(selectedMonth)
  );

  // ==========================================
  // SIX AUTOMATIC STATISTICS CARDS
  // ==========================================

  const present = periodRecords.filter(isPresent).length;

  const absent = periodRecords.filter(
    (record) => record.status === "Absent"
  ).length;

  const onLeave = periodRecords.filter(
    (record) => record.status === "On Leave"
  ).length;

  const late = periodRecords.filter(
    (record) => record.status === "Late"
  ).length;

  const attendanceRate = periodRecords.length
    ? Math.round(
        (present / periodRecords.length) * 100
      )
    : 0;

  const unit =
    viewMode === "daily"
      ? "Employees"
      : "Employee-days";

  const stats = [
    {
      title: "Total Employees",
      value: employees.length,
      icon: Users,
      color: "blue",
      description: "Registered workforce"
    },
    {
      title: "Present",
      value: present,
      icon: UserCheck,
      color: "green",
      description: `${unit} including late arrivals`
    },
    {
      title: "Absent",
      value: absent,
      icon: UserX,
      color: "red",
      description: `${unit} absent`
    },
    {
      title: "On Leave",
      value: onLeave,
      icon: CalendarDays,
      color: "purple",
      description: "Approved leave records"
    },
    {
      title: "Late Arrivals",
      value: late,
      icon: Clock,
      color: "orange",
      description: "Exceeded shift grace period"
    },
    {
      title: "Attendance Rate",
      value: periodRecords.length
        ? `${attendanceRate}%`
        : "—",
      icon: TrendingUp,
      color: "cyan",
      description: "Selected period"
    }
  ];

  // ==========================================
  // WORKFORCE INSIGHTS
  // ==========================================

  const completedRecords = periodRecords.filter(
    (record) => record.checkIn && record.checkOut
  );

  const totalWorkingMinutes = completedRecords.reduce(
    (total, record) =>
      total + calculateWorkingMinutes(record),
    0
  );

  const averageWorkingMinutes = completedRecords.length
    ? totalWorkingMinutes / completedRecords.length
    : 0;

  const punctuality = present
    ? (((present - late) / present) * 100).toFixed(1)
    : "0";

  const totalOvertime = completedRecords.reduce(
    (total, record) =>
      total + calculateOvertime(record),
    0
  );

  const insights = [
    {
      title: "Avg. Working Hours",
      value: completedRecords.length
        ? formatDuration(averageWorkingMinutes)
        : "—",
      description: "Per completed workday",
      icon: Clock
    },
    {
      title: "Punctuality",
      value: present ? `${punctuality}%` : "—",
      description: "On-time employee arrivals",
      icon: Timer
    },
    {
      title: "Total Overtime",
      value: formatDuration(totalOvertime),
      description: "Additional working hours",
      icon: TrendingUp
    }
  ];

  // ==========================================
  // DEPARTMENT PERFORMANCE
  // ==========================================

  const departmentPerformance = departments.map(
    (name) => {
      const records = periodRecords.filter(
        (record) => record.department === name
      );

      const attended = records.filter(isPresent).length;

      return {
        name,
        attended,
        total: records.length,
        rate: records.length
          ? Math.round(
              (attended / records.length) * 100
            )
          : 0
      };
    }
  );

  // ==========================================
  // WEEKLY ATTENDANCE LINE CHART
  // ==========================================

  const weeklyData = Array.from(
    { length: 7 },
    (_, index) => {
      const date = getDate(index - 6);

      const records = attendanceRecords.filter(
        (record) => record.date === date
      );

      const attended = records.filter(isPresent).length;

      return {
        date,
        day: new Date(
          `${date}T12:00:00`
        ).toLocaleDateString("en-IN", {
          weekday: "short"
        }),
        rate: records.length
          ? (attended / records.length) * 100
          : 0
      };
    }
  );

  const chartPoints = weeklyData.map(
    (day, index) => ({
      ...day,
      x: 65 + index * 120,
      y: 220 - day.rate * 1.9
    })
  );

  const linePoints = chartPoints
    .map((point) => `${point.x},${point.y}`)
    .join(" ");

  const areaPoints =
    `65,220 ${linePoints} 785,220`;

  // ==========================================
  // EMPLOYEE SEARCH AND FILTERS
  // ==========================================

  const filteredRecords = periodRecords.filter(
    (record) => {
      const keyword = search.toLowerCase().trim();

      const matchesSearch = [
        record.name,
        record.id,
        record.department
      ].some((value) =>
        value.toLowerCase().includes(keyword)
      );

      const matchesDepartment =
        department === "All" ||
        record.department === department;

      const matchesStatus =
        status === "All" ||
        record.status === status;

      return (
        matchesSearch &&
        matchesDepartment &&
        matchesStatus
      );
    }
  );

  // ==========================================
  // PAGINATION
  // ==========================================

  const totalPages = Math.max(
    1,
    Math.ceil(filteredRecords.length / pageSize)
  );

  const activePage = Math.min(
    currentPage,
    totalPages
  );

  const visibleRecords = filteredRecords.slice(
    (activePage - 1) * pageSize,
    activePage * pageSize
  );

  function resetFilters() {
    setSearch("");
    setDepartment("All");
    setStatus("All");
    setSelectedDate(today);
    setSelectedMonth(today.slice(0, 7));
    setCurrentPage(1);
  }

  // ==========================================
  // CSV REPORT DOWNLOAD
  // ==========================================

  function exportCSV() {
    const headers = [
      "Employee ID",
      "Employee Name",
      "Department",
      "Date",
      "Check In",
      "Check Out",
      "Working Hours",
      "Late Minutes",
      "Overtime",
      "Status",
      "Leave Type",
      "Leave Approval"
    ];

    const rows = filteredRecords.map((record) => [
      record.id,
      record.name,
      record.department,
      record.date,
      formatTime(record.checkIn),
      formatTime(record.checkOut),
      workingHours(record),
      record.checkIn
        ? calculateLateMinutes(record)
        : "",
      record.checkOut
        ? formatDuration(calculateOvertime(record))
        : "",
      record.status,
      record.leaveType || "",
      record.leaveApproval || ""
    ]);

    function escapeCSV(value) {
      let text = String(value ?? "");

      if (/^[=+\-@\t\r]/.test(text)) {
        text = "'" + text;
      }

      return `"${text.replaceAll('"', '""')}"`;
    }

    const csv = [headers, ...rows]
      .map((row) => row.map(escapeCSV).join(","))
      .join("\r\n");

    const blob = new Blob(["\uFEFF", csv], {
      type: "text/csv;charset=utf-8;"
    });

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;

    link.download = `WorkSync-Attendance-${
      viewMode === "daily"
        ? selectedDate
        : selectedMonth
    }.csv`;

    document.body.appendChild(link);

    link.click();
    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  // ==========================================
  // PAGE UI
  // ==========================================

  return (
    <div className="admin-layout">

      <AdminSidebar />

      <main className="admin-content attendance-page">

        {/* PAGE HEADER */}

        <div className="att-header">

          <div>
            <span className="att-breadcrumb">
              Workforce Management / Attendance
            </span>

            <h1>Attendance Management</h1>

            <p>
              Monitor workforce attendance, punctuality
              and employee working hours.
            </p>
          </div>

          <button
            className="att-primary-btn"
            onClick={exportCSV}
            disabled={!filteredRecords.length}
          >
            <Download size={18} />
            Export Report
          </button>

        </div>

        {/* DAILY AND MONTHLY SELECTOR */}

        <div className="att-period-bar">

          <div className="att-tabs">

            <button
              className={
                viewMode === "daily" ? "active" : ""
              }
              onClick={() => {
                setViewMode("daily");
                setCurrentPage(1);
              }}
            >
              <CalendarCheck size={17} />
              Daily Attendance
            </button>

            <button
              className={
                viewMode === "monthly" ? "active" : ""
              }
              onClick={() => {
                setViewMode("monthly");
                setCurrentPage(1);
              }}
            >
              <CalendarDays size={17} />
              Monthly Attendance
            </button>

          </div>

          {viewMode === "daily" ? (
            <input
              type="date"
              aria-label="Attendance date"
              value={selectedDate}
              max={today}
              onChange={(e) => {
                setSelectedDate(e.target.value);
                setCurrentPage(1);
              }}
            />
          ) : (
            <input
              type="month"
              aria-label="Attendance month"
              value={selectedMonth}
              max={today.slice(0, 7)}
              onChange={(e) => {
                setSelectedMonth(e.target.value);
                setCurrentPage(1);
              }}
            />
          )}

        </div>

        {/* SIX STATISTICS CARDS */}

        <div className="att-stats-grid">

          {stats.map((item) => (
            <div
              className="att-stat-card"
              key={item.title}
            >

              <div className="att-stat-top">

                <span>{item.title}</span>

                <div
                  className={`att-stat-icon ${item.color}`}
                >
                  <item.icon size={23} />
                </div>

              </div>

              <h2>{item.value}</h2>

              <p>{item.description}</p>

            </div>
          ))}

        </div>

        {/* PREMIUM ANALYTICS SECTION */}

        <div className="att-premium-analytics">

          {/* WORKFORCE INSIGHTS */}

          <section className="att-panel">

            <div className="att-panel-header">

              <div>
                <h2>Workforce Insights</h2>

                <p>
                  Employee productivity and punctuality
                  metrics
                </p>
              </div>

            </div>

            <div className="att-insights-grid">

              {insights.map((item) => (
                <div
                  className="att-insight-card"
                  key={item.title}
                >

                  <div className="att-insight-icon">
                    <item.icon size={21} />
                  </div>

                  <span>{item.title}</span>

                  <h3>{item.value}</h3>

                  <small>{item.description}</small>

                </div>
              ))}

            </div>

          </section>

          {/* ATTENDANCE SCORE AND DEPARTMENT */}

          <div className="att-performance-grid">

            {/* DARK NAVY SCORE CARD */}

            <section className="att-score-card">

              <div className="att-score-header">

                <div>
                  <h2>Attendance Score</h2>
                  <p>Workforce availability</p>
                </div>

                <TrendingUp size={22} />

              </div>

              <div className="att-score-circle">

                <svg
                  viewBox="0 0 220 220"
                  role="img"
                  aria-label={`Attendance score ${attendanceRate}%`}
                >

                  <defs>
                    <linearGradient
                      id="attendanceScoreGradient"
                      x1="0%"
                      y1="0%"
                      x2="100%"
                      y2="100%"
                    >
                      <stop
                        offset="0%"
                        stopColor="#93c5fd"
                      />

                      <stop
                        offset="100%"
                        stopColor="#3b82f6"
                      />
                    </linearGradient>
                  </defs>

                  <circle
                    cx="110"
                    cy="110"
                    r="88"
                    fill="none"
                    stroke="#334155"
                    strokeWidth="13"
                  />

                  {attendanceRate > 0 && (
                    <circle
                      cx="110"
                      cy="110"
                      r="88"
                      fill="none"
                      stroke="url(#attendanceScoreGradient)"
                      strokeWidth="13"
                      strokeLinecap="round"
                      pathLength="100"
                      strokeDasharray={`${attendanceRate} 100`}
                      transform="rotate(-90 110 110)"
                      className="att-score-progress"
                    />
                  )}

                  <text
                    x="110"
                    y="112"
                    textAnchor="middle"
                    className="att-score-value"
                  >
                    {periodRecords.length
                      ? `${attendanceRate}%`
                      : "—"}
                  </text>

                  <text
                    x="110"
                    y="137"
                    textAnchor="middle"
                    className="att-score-caption"
                  >
                    {viewMode === "daily"
                      ? "Daily Attendance"
                      : "Monthly Attendance"}
                  </text>

                </svg>

              </div>

              <div className="att-score-description">
                {present} of {periodRecords.length} records
                attended
              </div>

              <div className="att-score-footer">

                <span>Attendance Target</span>

                <strong>{ATTENDANCE_TARGET}%</strong>

              </div>

            </section>

            {/* DEPARTMENT PERFORMANCE */}

            <section className="att-panel att-department-panel">

              <div className="att-panel-header">

                <div>
                  <h2>Department Performance</h2>

                  <p>
                    Attendance comparison across departments
                  </p>
                </div>

              </div>

              <div className="att-department-list">

                {departmentPerformance.map((item) => (
                  <div
                    className="att-department-item"
                    key={item.name}
                  >

                    <div className="att-department-heading">

                      <div>

                        <h3>{item.name}</h3>

                        <small>
                          {item.attended} of {item.total}
                          {" "}records
                        </small>

                      </div>

                      <strong>
                        {item.total
                          ? `${item.rate}%`
                          : "—"}
                      </strong>

                    </div>

                    <div
                      className="att-department-track"
                      role="progressbar"
                      aria-label={item.name}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={item.rate}
                    >

                      <div
                        className="att-department-fill"
                        style={{
                          width: `${item.rate}%`
                        }}
                      />

                    </div>

                  </div>
                ))}

              </div>

            </section>

          </div>

          {/* WEEKLY ATTENDANCE TREND */}

          <section className="att-panel att-trend-panel">

            <div className="att-panel-header">

              <div>

                <h2>Weekly Attendance Trend</h2>

                <p>
                  Workforce performance over the last 7 days
                </p>

              </div>

              <span className="att-label">
                Last 7 Days
              </span>

            </div>

            <div className="att-trend-chart">

              <svg
                viewBox="0 0 850 270"
                role="img"
                aria-label="Weekly attendance percentage trend"
              >

                <defs>

                  <linearGradient
                    id="attendanceAreaGradient"
                    x1="0%"
                    y1="0%"
                    x2="0%"
                    y2="100%"
                  >

                    <stop
                      offset="0%"
                      stopColor="#2563eb"
                      stopOpacity="0.15"
                    />

                    <stop
                      offset="100%"
                      stopColor="#2563eb"
                      stopOpacity="0.01"
                    />

                  </linearGradient>

                </defs>

                {[0, 25, 50, 75, 100].map((value) => {
                  const y = 220 - value * 1.9;

                  return (
                    <g key={value}>

                      <line
                        x1="65"
                        y1={y}
                        x2="785"
                        y2={y}
                        stroke="#e2e8f0"
                        strokeDasharray="5 6"
                      />

                      <text
                        x="48"
                        y={y + 4}
                        textAnchor="end"
                        className="att-trend-axis"
                      >
                        {value}%
                      </text>

                    </g>
                  );
                })}

                <polygon
                  points={areaPoints}
                  fill="url(#attendanceAreaGradient)"
                />

                <polyline
                  points={linePoints}
                  fill="none"
                  stroke="#2563eb"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />

                {chartPoints.map((point) => (
                  <g key={point.date}>

                    <circle
                      cx={point.x}
                      cy={point.y}
                      r="6"
                      fill="white"
                      stroke="#2563eb"
                      strokeWidth="3"
                    >
                      <title>
                        {formatDate(point.date)}:
                        {" "}{point.rate}%
                      </title>
                    </circle>

                    <text
                      x={point.x}
                      y={point.y - 15}
                      textAnchor="middle"
                      className="att-trend-percentage"
                    >
                      {point.rate}%
                    </text>

                    <text
                      x={point.x}
                      y="250"
                      textAnchor="middle"
                      className="att-trend-axis"
                    >
                      {point.day}
                    </text>

                  </g>
                ))}

              </svg>

            </div>

            <div className="att-trend-legend">
              <span />
              Attendance Rate
            </div>

          </section>

        </div>

        {/* EMPLOYEE ATTENDANCE RECORDS */}

        <section className="att-panel">

          <div className="att-panel-header">

            <div>
              <h2>Employee Attendance Records</h2>

              <p>
                Monitor employee check-in, check-out,
                working hours and leave records.
              </p>
            </div>

          </div>

          {/* SEARCH AND FILTERS */}

          <div className="att-filters">

            <div className="att-search">

              <Search size={19} />

              <input
                type="search"
                placeholder="Search employee, ID..."
                aria-label="Search employee"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setCurrentPage(1);
                }}
              />

            </div>

            <select
              aria-label="Department"
              value={department}
              onChange={(e) => {
                setDepartment(e.target.value);
                setCurrentPage(1);
              }}
            >

              <option value="All">
                All Departments
              </option>

              {departments.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}

            </select>

            <select
              aria-label="Attendance status"
              value={status}
              onChange={(e) => {
                setStatus(e.target.value);
                setCurrentPage(1);
              }}
            >

              <option value="All">All Status</option>
              <option value="Present">Present</option>
              <option value="Late">Late</option>
              <option value="Absent">Absent</option>
              <option value="On Leave">On Leave</option>

            </select>

            <button
              className="att-reset-btn"
              onClick={resetFilters}
            >
              <RefreshCw size={16} />
              Reset
            </button>

          </div>

          <p className="att-result-count">
            Showing {filteredRecords.length} of
            {" "}{periodRecords.length} records
          </p>

          {/* ATTENDANCE TABLE */}

          <div className="att-table-wrapper">

            <table className="att-table">

              <thead>

                <tr>

                  <th>Employee</th>
                  <th>Department</th>
                  <th>Date</th>
                  <th>Check In</th>
                  <th>Check Out</th>
                  <th>Working Hours</th>
                  <th>Late By</th>
                  <th>Overtime</th>
                  <th>Status</th>
                  <th>Action</th>

                </tr>

              </thead>

              <tbody>

                {visibleRecords.length === 0 ? (

                  <tr>

                    <td colSpan="10">

                      <div className="att-empty">

                        <CalendarDays size={48} />

                        <h3>
                          No attendance records found
                        </h3>

                        <p>
                          Try changing the date or filters.
                        </p>

                      </div>

                    </td>

                  </tr>

                ) : (

                  visibleRecords.map((record) => (

                    <tr key={record.recordId}>

                      <td>

                        <div className="att-employee">

                          <div className="att-avatar">
                            {getInitials(record.name)}
                          </div>

                          <div>

                            <strong>
                              {record.name}
                            </strong>

                            <small>
                              {record.id}
                            </small>

                          </div>

                        </div>

                      </td>

                      <td>{record.department}</td>

                      <td>
                        {formatDate(record.date)}
                      </td>

                      <td>
                        {formatTime(record.checkIn)}
                      </td>

                      <td>
                        {formatTime(record.checkOut)}
                      </td>

                      <td>
                        {workingHours(record)}
                      </td>

                      <td className="att-late-text">

                        {calculateLateMinutes(record)
                          ? `${calculateLateMinutes(record)}m`
                          : "—"}

                      </td>

                      <td className="att-overtime-text">

                        {record.checkOut
                          ? formatDuration(
                              calculateOvertime(record)
                            )
                          : "—"}

                      </td>

                      <td>

                        <span
                          className={`att-status ${statusClass(
                            record.status
                          )}`}
                        >
                          {record.status}
                        </span>

                      </td>

                      <td>

                        <button
                          className="att-view-btn"
                          onClick={() =>
                            setSelectedRecord(record)
                          }
                        >
                          <Eye size={16} />
                          View
                        </button>

                      </td>

                    </tr>

                  ))

                )}

              </tbody>

            </table>

          </div>

          {/* PAGINATION */}

          <div className="att-pagination">

            <span>
              Page {activePage} of {totalPages}
            </span>

            <div>

              <button
                disabled={activePage === 1}
                onClick={() =>
                  setCurrentPage(activePage - 1)
                }
              >
                <ChevronLeft size={16} />
                Previous
              </button>

              <button
                disabled={activePage >= totalPages}
                onClick={() =>
                  setCurrentPage(activePage + 1)
                }
              >
                Next
                <ChevronRight size={16} />
              </button>

            </div>

          </div>

        </section>

        {/* EMPLOYEE ATTENDANCE DETAILS POPUP */}

        {selectedRecord && (

          <div
            className="att-overlay"
            onClick={() => setSelectedRecord(null)}
          >

            <div
              className="att-modal"
              role="dialog"
              aria-modal="true"
              aria-labelledby="attendance-modal-title"
              onClick={(e) => e.stopPropagation()}
            >

              <div className="att-modal-header">

                <div>

                  <h2 id="attendance-modal-title">
                    Attendance Details
                  </h2>

                  <p>
                    Employee attendance information
                  </p>

                </div>

                <button
                  className="att-close-btn"
                  aria-label="Close attendance details"
                  autoFocus
                  onClick={() =>
                    setSelectedRecord(null)
                  }
                >
                  <X size={23} />
                </button>

              </div>

              <div className="att-modal-body">

                {/* EMPLOYEE PROFILE */}

                <div className="att-profile">

                  <div className="att-profile-avatar">

                    {getInitials(selectedRecord.name)}

                  </div>

                  <div className="att-profile-info">

                    <h2>{selectedRecord.name}</h2>

                    <p>
                      {selectedRecord.department}
                      {" "}Department
                    </p>

                    <small>
                      {selectedRecord.id}
                    </small>

                  </div>

                  <span
                    className={`att-status ${statusClass(
                      selectedRecord.status
                    )}`}
                  >
                    {selectedRecord.status}
                  </span>

                </div>

                {/* BASIC ATTENDANCE INFORMATION */}

                <div className="att-detail-grid">

                  {[
                    [
                      "Attendance Date",
                      formatDate(selectedRecord.date)
                    ],
                    [
                      "Department",
                      selectedRecord.department
                    ],
                    [
                      "Check In",
                      formatTime(selectedRecord.checkIn)
                    ],
                    [
                      "Check Out",
                      formatTime(selectedRecord.checkOut)
                    ],
                    [
                      "Working Hours",
                      workingHours(selectedRecord)
                    ],
                    [
                      "Late Arrival",
                      selectedRecord.checkIn
                        ? `${calculateLateMinutes(
                            selectedRecord
                          )} minutes`
                        : "—"
                    ],
                    [
                      "Overtime",
                      selectedRecord.checkOut
                        ? formatDuration(
                            calculateOvertime(
                              selectedRecord
                            )
                          )
                        : "—"
                    ],
                    [
                      "Work Shift",
                      selectedRecord.shift
                    ],
                    [
                      "Shift Timing",
                      `${formatTime(SHIFT_START)} - ${formatTime(
                        SHIFT_END
                      )}`
                    ],
                    [
                      "Scheduled Break",
                      `${BREAK_MINUTES} minutes`
                    ]
                  ].map(([label, value]) => (

                    <div key={label}>

                      <label>{label}</label>

                      <strong>{value}</strong>

                    </div>

                  ))}

                </div>

                {/* LEAVE INFORMATION - ONLY ON LEAVE */}

                {selectedRecord.status === "On Leave" && (

                  <section className="att-leave-section">

                    <div className="att-leave-header">

                      <div className="att-leave-icon">
                        <CalendarDays size={22} />
                      </div>

                      <div>

                        <h3>Leave Information</h3>

                        <p>
                          Employee leave request details
                        </p>

                      </div>

                    </div>

                    <div className="att-leave-grid">

                      <div>

                        <label>Leave Type</label>

                        <strong>
                          {selectedRecord.leaveType ||
                            "Not Available"}
                        </strong>

                      </div>

                      <div>

                        <label>Approval Status</label>

                        <span
                          className={`att-leave-approval ${
                            selectedRecord.leaveApproval ===
                            "Approved"
                              ? "approved"
                              : "pending"
                          }`}
                        >
                          {selectedRecord.leaveApproval ||
                            "Pending"}
                        </span>

                      </div>

                      <div>

                        <label>Leave From</label>

                        <strong>
                          {formatDate(
                            selectedRecord.leaveFrom ||
                              selectedRecord.date
                          )}
                        </strong>

                      </div>

                      <div>

                        <label>Leave To</label>

                        <strong>
                          {formatDate(
                            selectedRecord.leaveTo ||
                              selectedRecord.date
                          )}
                        </strong>

                      </div>

                      <div>

                        <label>Duration</label>

                        <strong>
                          {selectedRecord.leaveDays} Day
                          {selectedRecord.leaveDays !== 1
                            ? "s"
                            : ""}
                        </strong>

                      </div>

                      <div>

                        <label>Approved By</label>

                        <strong>
                          {selectedRecord.approvedBy || "—"}
                        </strong>

                      </div>

                    </div>

                    {/* LEAVE REASON */}

                    <div className="att-leave-reason">

                      <label>Leave Reason</label>

                      <p>
                        {selectedRecord.leaveReason ||
                          "No reason provided."}
                      </p>

                    </div>

                    <div className="att-leave-security">

                      <ShieldCheck size={16} />

                      <span>
                        Read-only leave information
                      </span>

                    </div>

                  </section>

                )}

                {/* LOCATION INFORMATION */}

                <div className="att-location-box">

                  <MapPin size={23} />

                  <div>

                    <strong>
                      Assigned Work Location
                    </strong>

                    <p>{selectedRecord.location}</p>

                    <small>
                      GPS verification pending integration
                    </small>

                  </div>

                </div>

                {/* ATTENDANCE POLICY */}

                <div className="att-policy-box">

                  <Timer size={22} />

                  <div>

                    <strong>Attendance Policy</strong>

                    <p>
                      8 working hours, 60-minute break
                      and 15-minute late arrival grace period.
                    </p>

                  </div>

                </div>

                {/* SECURITY INFORMATION */}

                <div className="att-security-box">

                  <ShieldCheck size={22} />

                  <p>
                    Read-only attendance record.
                    Authorized corrections and audit logs
                    will be managed through the backend.
                  </p>

                </div>

              </div>

              {/* POPUP FOOTER */}

              <div className="att-modal-footer">

                <button
                  className="att-primary-btn"
                  onClick={() =>
                    setSelectedRecord(null)
                  }
                >
                  Close
                </button>

              </div>

            </div>

          </div>

        )}

      </main>

    </div>
  );
}

export default Attendance;