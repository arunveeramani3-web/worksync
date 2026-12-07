import { useState, useMemo, useEffect, useRef } from "react";
import AdminSidebar from "../components/AdminSidebar";

import { jsPDF } from "jspdf";
import { autoTable } from "jspdf-autotable";
import * as XLSX from "xlsx";

import {
  LayoutDashboard,
  Users,
  Briefcase,
  CalendarCheck,
  CalendarDays,
  Receipt,
  IndianRupee,
  TrendingUp,
  MapPin,
  Lightbulb,
  UserPlus,
  CircleCheck,
  Clock,
  Download,
  FileText,
  FileSpreadsheet,
  ChevronRight,
  ChevronLeft,
  Eye,
  X,
  Search,
  ShieldCheck,
  RefreshCw
} from "lucide-react";

// ==========================================
// REPORT CONFIGURATION
// ==========================================

const REPORTS = [
  {
    id: "overview",
    title: "Business Overview",
    description: "Overall company performance and growth",
    icon: LayoutDashboard
  },
  {
    id: "employees",
    title: "Employee Report",
    description: "Employee workload and service performance",
    icon: Users
  },
  {
    id: "jobs",
    title: "Jobs Report",
    description: "Completed, pending and repeated complaints",
    icon: Briefcase
  },
  {
    id: "attendance",
    title: "Attendance Report",
    description: "Attendance, leave, working hours and overtime",
    icon: CalendarCheck
  },
  {
    id: "expenses",
    title: "Expense Report",
    description: "Equipment, materials and service expenses",
    icon: Receipt
  },
  {
    id: "profit",
    title: "Revenue & Profit",
    description: "Service earnings and business profitability",
    icon: IndianRupee
  },
  {
    id: "customers",
    title: "Customer Report",
    description: "New, returning and inactive customers",
    icon: UserPlus
  },
  {
    id: "areas",
    title: "Area-wise Demand",
    description: "Location-based complaint and service demand",
    icon: MapPin
  },
  {
    id: "growth",
    title: "Business Opportunities",
    description: "Business improvement and expansion opportunities",
    icon: Lightbulb
  }
];

const EMPLOYEES = [
  { id: "EMP-001", name: "Kumar", department: "Network" },
  { id: "EMP-002", name: "Ravi", department: "Hardware" },
  { id: "EMP-003", name: "Prakash", department: "Software" },
  { id: "EMP-004", name: "Vijay", department: "Electrical" },
  { id: "EMP-005", name: "Suresh", department: "Network" },
  { id: "EMP-006", name: "Rajesh", department: "Hardware" },
  { id: "EMP-007", name: "Dinesh", department: "Network" },
  { id: "EMP-008", name: "Santhosh", department: "Hardware" }
];

const SERVICE_TYPES = [
  {
    area: "Gandhipuram",
    pincode: "641012",
    category: "Network Failure",
    department: "Network",
    equipment: "LAN Cable",
    purpose: "Network connection replacement",
    unitPrice: 250,
    opportunity: "Explore monthly network maintenance packages."
  },
  {
    area: "Peelamedu",
    pincode: "641004",
    category: "CCTV Service",
    department: "Hardware",
    equipment: "CCTV Cable",
    purpose: "Camera installation and repair",
    unitPrice: 450,
    opportunity: "Explore CCTV installation and maintenance contracts."
  },
  {
    area: "Saravanampatti",
    pincode: "641035",
    category: "Software Issue",
    department: "Software",
    equipment: "Software License",
    purpose: "System maintenance",
    unitPrice: 600,
    opportunity: "Explore recurring IT support packages."
  },
  {
    area: "Singanallur",
    pincode: "641005",
    category: "Electrical Issue",
    department: "Electrical",
    equipment: "Power Adapter",
    purpose: "Electrical component replacement",
    unitPrice: 350,
    opportunity: "Explore preventive electrical maintenance."
  },
  {
    area: "RS Puram",
    pincode: "641002",
    category: "Hardware Issue",
    department: "Hardware",
    equipment: "SSD",
    purpose: "System hardware replacement",
    unitPrice: 1800,
    opportunity: "Explore computer repair and upgrade packages."
  }
];

// ==========================================
// DATE AND NUMBER UTILITIES
// ==========================================

function dateKey(date = new Date()) {
  return (
    date.getFullYear() +
    "-" +
    String(date.getMonth() + 1).padStart(2, "0") +
    "-" +
    String(date.getDate()).padStart(2, "0")
  );
}

function addDays(value, days) {
  const date = new Date(`${value}T12:00:00`);
  date.setDate(date.getDate() + days);
  return dateKey(date);
}

const TODAY = dateKey();
const DEMO_START = addDays(TODAY, -364);

function formatDate(value) {
  if (!value) return "—";

  return new Date(`${value}T12:00:00`).toLocaleDateString(
    "en-IN",
    {
      day: "2-digit",
      month: "short",
      year: "numeric"
    }
  );
}

function money(value) {
  return `₹${Number(value).toLocaleString("en-IN")}`;
}

function sum(records, field) {
  return records.reduce(
    (total, record) => total + Number(record[field] || 0),
    0
  );
}

function percentage(value, total) {
  return total ? (value / total) * 100 : 0;
}

function duration(minutes) {
  const value = Math.round(minutes || 0);
  return `${Math.floor(value / 60)}h ${value % 60}m`;
}

function dayDifference(from, to) {
  return Math.round(
    (Date.parse(to) - Date.parse(from)) / 86400000
  );
}

function inRange(date, range) {
  return Boolean(
    date &&
    range &&
    date >= range.from &&
    date <= range.to
  );
}

function getWeekStart() {
  const date = new Date();
  const offset = (date.getDay() + 6) % 7;

  return addDays(TODAY, -offset);
}

function defaultPeriod() {
  return {
    mode: "monthly",
    date: TODAY,
    week: getWeekStart(),
    month: TODAY.slice(0, 7),
    year: TODAY.slice(0, 4),
    from: addDays(TODAY, -6),
    to: TODAY
  };
}

function getRange(config) {
  let from;
  let to;

  if (config.mode === "daily") {
    from = config.date;
    to = config.date;
  }

  if (config.mode === "weekly") {
    from = config.week;
    to = from ? addDays(from, 6) : "";
  }

  if (config.mode === "monthly") {
    if (!config.month) return null;

    const [year, month] = config.month
      .split("-")
      .map(Number);

    from = `${config.month}-01`;
    to = dateKey(new Date(year, month, 0));
  }

  if (config.mode === "yearly") {
    if (!/^\d{4}$/.test(config.year)) return null;

    from = `${config.year}-01-01`;
    to = `${config.year}-12-31`;
  }

  if (config.mode === "custom") {
    from = config.from;
    to = config.to;
  }

  if (!from || !to || from > to || from > TODAY) {
    return null;
  }

  // Do not include future dates
  if (to > TODAY) to = TODAY;

  return { from, to };
}

function previousRange(range) {
  const days = dayDifference(range.from, range.to) + 1;

  return {
    from: addDays(range.from, -days),
    to: addDays(range.from, -1)
  };
}

function rangeLabel(range) {
  if (!range) return "Invalid reporting period";

  return `${formatDate(range.from)} - ${formatDate(range.to)}`;
}

function coverageMessage(range) {
  if (!range) return "Select a valid date range.";

  if (range.to < DEMO_START) {
    return "No demo records available for this period.";
  }

  if (range.from < DEMO_START) {
    return `Partial demo data from ${formatDate(DEMO_START)}.`;
  }

  return "";
}

// ==========================================
// GENERATE DUMMY BUSINESS RECORDS
// Later replace with Spring Boot API data
// ==========================================

function createDemoData() {
  const jobs = [];
  const expenses = [];
  const attendance = [];
  const operatingCosts = [];
  const customerMap = new Map();
  const previousComplaints = new Map();

  for (let day = 0; day < 365; day++) {
    const date = addDays(DEMO_START, day);
    const jobCount = 5 + ((day * 7) % 8);

    // Sample daily operating expenses

    operatingCosts.push({
      date,
      salary: 3200,
      rent: 600,
      administration: 250
    });

    // Sample employee attendance

    EMPLOYEES.forEach((employee, index) => {
      const value = (day * 3 + index * 7) % 20;

      const status =
        value === 0
          ? "On Leave"
          : value === 1
          ? "Absent"
          : value < 5
          ? "Late"
          : "Present";

      const worked =
        status === "Absent" || status === "On Leave"
          ? 0
          : status === "Late"
          ? 450 + ((day + index) % 30)
          : 480 + ((day + index) % 4) * 15;

      attendance.push({
        employeeId: employee.id,
        name: employee.name,
        department: employee.department,
        date,
        status,
        workedMinutes: worked,
        overtime: Math.max(0, worked - 480)
      });
    });

    // Sample service jobs

    for (let index = 0; index < jobCount; index++) {
      const customerCount = Math.min(
        420,
        30 + Math.floor(day * 1.2)
      );

      const customerNumber =
        (day * 11 + index * 17) % customerCount + 1;

      const customerId =
        `CUS-${String(customerNumber).padStart(4, "0")}`;

      const customerName = `Customer ${customerNumber}`;

      const service =
        SERVICE_TYPES[customerNumber % SERVICE_TYPES.length];

      const technicians = EMPLOYEES.filter(
        (employee) =>
          employee.department === service.department
      );

      const technician =
        technicians[(day + index) % technicians.length];

      const ticketId = `WS-${1001 + jobs.length}`;

      const progress = (day + index * 3) % 12;

      const completionDate =
        progress < 10
          ? addDays(date, progress % 3)
          : null;

      const completedOn =
        completionDate && completionDate <= TODAY
          ? completionDate
          : null;

      const completionMinutes =
        60 + ((day * 13 + index * 41) % 360);

      const complaintKey =
        `${customerId}-${service.pincode}-${service.category}`;

      const lastComplaint =
        previousComplaints.get(complaintKey);

      const repeatComplaint = Boolean(
        lastComplaint &&
        dayDifference(lastComplaint, date) <= 30
      );

      previousComplaints.set(complaintKey, date);

      // Customer history

      if (!customerMap.has(customerId)) {
        customerMap.set(customerId, {
          id: customerId,
          name: customerName,
          area: service.area,
          firstSeen: date
        });
      }

      const serviceCharge =
        900 + ((day + index * 5) % 12) * 200;

      jobs.push({
        id: ticketId,
        ticketId,
        customerId,
        customerName,
        employeeId: technician.id,
        technician: technician.name,
        department: technician.department,
        category: service.category,
        area: service.area,
        pincode: service.pincode,
        source: index % 3 === 0 ? "Online" : "Phone",
        priority: index % 4 === 0 ? "High" : "Normal",
        date,
        completedOn,
        deadline: addDays(date, 2),
        completionMinutes,
        repeatComplaint,
        serviceCharge: completedOn ? serviceCharge : 0
      });

      // Equipment and spare parts expenses

      if ((day + index) % 3 !== 0) {
        const quantity = index % 2 + 1;

        expenses.push({
          id: `EXP-${expenses.length + 1}`,
          ticketId,
          date,
          technician: technician.name,
          department: technician.department,
          type: "Equipment / Materials",
          item: service.equipment,
          purpose: service.purpose,
          quantity,
          unitPrice: service.unitPrice,
          amount: quantity * service.unitPrice,
          approval: "Approved"
        });
      }

      // Travel expenses

      expenses.push({
        id: `EXP-${expenses.length + 1}`,
        ticketId,
        date,
        technician: technician.name,
        department: technician.department,
        type: "Travel",
        item: "Fuel / Travel",
        purpose: "Customer site visit",
        quantity: 1,
        unitPrice: 80 + (index % 4) * 30,
        amount: 80 + (index % 4) * 30,
        approval: "Approved"
      });
    }
  }

  return {
    jobs,
    expenses,
    attendance,
    operatingCosts,
    customers: [...customerMap.values()]
  };
}

const DATA = createDemoData();

// ==========================================
// JOB STATUS AS OF REPORT END DATE
// ==========================================

function isCompleted(job, endDate) {
  return Boolean(
    job.completedOn &&
    job.completedOn <= endDate
  );
}

function isOverdue(job, endDate) {
  return (
    !isCompleted(job, endDate) &&
    job.deadline < endDate
  );
}

function getJobStatus(job, endDate) {
  if (isCompleted(job, endDate)) return "Completed";
  if (isOverdue(job, endDate)) return "Overdue";
  return "Pending";
}

function isPresent(record) {
  return (
    record.status === "Present" ||
    record.status === "Late"
  );
}

// ==========================================
// CALCULATE BUSINESS PERFORMANCE
// ==========================================

function calculateBusiness(range) {
  if (!range) return null;

  const jobs = DATA.jobs.filter(
    (job) => inRange(job.date, range)
  );

  const completed = jobs.filter(
    (job) => isCompleted(job, range.to)
  );

  const pending = jobs.filter(
    (job) => !isCompleted(job, range.to)
  );

  const overdue = pending.filter(
    (job) => isOverdue(job, range.to)
  );

  // Revenue based on completed service date,
  // not the original complaint registration date

  const revenueJobs = DATA.jobs.filter(
    (job) => inRange(job.completedOn, range)
  );

  const expenses = DATA.expenses.filter(
    (record) =>
      inRange(record.date, range) &&
      record.approval === "Approved"
  );

  const attendance = DATA.attendance.filter(
    (record) => inRange(record.date, range)
  );

  const operatingCosts = DATA.operatingCosts.filter(
    (record) => inRange(record.date, range)
  );

  const equipmentExpenses = sum(
    expenses.filter(
      (item) => item.type === "Equipment / Materials"
    ),
    "amount"
  );

  const travelExpenses = sum(
    expenses.filter(
      (item) => item.type === "Travel"
    ),
    "amount"
  );

  const salaryExpenses = sum(operatingCosts, "salary");
  const rentExpenses = sum(operatingCosts, "rent");

  const adminExpenses = sum(
    operatingCosts,
    "administration"
  );

  const serviceExpenses = sum(expenses, "amount");

  const totalOperatingExpenses =
    salaryExpenses +
    rentExpenses +
    adminExpenses;

  const totalExpenses =
    serviceExpenses + totalOperatingExpenses;

  const revenue = sum(revenueJobs, "serviceCharge");

  const serviceProfit = revenue - serviceExpenses;

  const estimatedProfit = revenue - totalExpenses;

  const present = attendance.filter(isPresent).length;

  const absent = attendance.filter(
    (item) => item.status === "Absent"
  ).length;

  const leave = attendance.filter(
    (item) => item.status === "On Leave"
  ).length;

  const late = attendance.filter(
    (item) => item.status === "Late"
  ).length;

  const newCustomers = DATA.customers.filter(
    (customer) => inRange(customer.firstSeen, range)
  );

  const activeCustomerIds = new Set(
    jobs.map((job) => job.customerId)
  );

  const returningCustomers = DATA.customers.filter(
    (customer) =>
      customer.firstSeen < range.from &&
      activeCustomerIds.has(customer.id)
  );

  // Latest recorded activity as of selected period

  const customerHistory = new Map();

  DATA.jobs.forEach((job) => {
    if (job.date <= range.to) {
      customerHistory.set(job.customerId, job.date);
    }
  });

  const inactiveCustomers = DATA.customers
    .filter((customer) => {
      const lastVisit = customerHistory.get(customer.id);

      return (
        lastVisit &&
        dayDifference(lastVisit, range.to) >= 60
      );
    })
    .map((customer) => ({
      ...customer,
      lastVisit: customerHistory.get(customer.id)
    }));

  const repeatJobs = jobs.filter(
    (job) => job.repeatComplaint
  );

  const averageCompletionTime = completed.length
    ? sum(completed, "completionMinutes") / completed.length
    : 0;

  return {
    range,
    jobs,
    completed,
    pending,
    overdue,
    revenueJobs,
    expenses,
    attendance,
    revenue,
    equipmentExpenses,
    travelExpenses,
    salaryExpenses,
    rentExpenses,
    adminExpenses,
    totalExpenses,
    serviceExpenses,
    totalOperatingExpenses,
    serviceProfit,
    estimatedProfit,
    profitMargin: percentage(estimatedProfit, revenue),
    present,
    absent,
    leave,
    late,
    attendanceRate: percentage(present, attendance.length),
    completionRate: percentage(completed.length, jobs.length),
    averageCompletionTime,
    newCustomers,
    returningCustomers,
    inactiveCustomers,
    repeatJobs,
    phoneJobs: jobs.filter((job) => job.source === "Phone").length,
    onlineJobs: jobs.filter((job) => job.source === "Online").length
  };
}

// ==========================================
// EMPLOYEE PERFORMANCE
// ==========================================

function employeePerformance(business) {
  return EMPLOYEES.map((employee) => {
    const jobs = business.jobs.filter(
      (job) => job.employeeId === employee.id
    );

    const completed = jobs.filter(
      (job) => isCompleted(job, business.range.to)
    );

    const attendance = business.attendance.filter(
      (record) => record.employeeId === employee.id
    );

    const present = attendance.filter(isPresent).length;

    return {
      ...employee,
      assigned: jobs.length,
      completed: completed.length,
      pending: jobs.length - completed.length,
      overdue: jobs.filter(
        (job) => isOverdue(job, business.range.to)
      ).length,
      repeat: jobs.filter(
        (job) => job.repeatComplaint
      ).length,
      rate: percentage(completed.length, jobs.length),
      averageTime: completed.length
        ? sum(completed, "completionMinutes") / completed.length
        : 0,
      attendanceRate: percentage(present, attendance.length)
    };
  });
}

// ==========================================
// AREA-WISE DEMAND ANALYSIS
// ==========================================

function areaPerformance(business) {
  return SERVICE_TYPES.map((service) => {
    const jobs = business.jobs.filter(
      (job) =>
        job.pincode === service.pincode &&
        job.category === service.category
    );

    const uniqueCustomers = new Set(
      jobs.map((job) => job.customerId)
    ).size;

    const repeats = jobs.filter(
      (job) => job.repeatComplaint
    ).length;

    const repeatRate = percentage(repeats, jobs.length);

    return {
      ...service,
      total: jobs.length,
      customers: uniqueCustomers,
      repeats,
      repeatRate,
      demand:
        uniqueCustomers >= 10
          ? "High"
          : uniqueCustomers >= 5
          ? "Medium"
          : "Low"
    };
  }).filter((item) => item.total > 0)
    .sort((a, b) => b.customers - a.customers);
}

// ==========================================
// BUSINESS OPPORTUNITIES - WITHOUT AI
// ==========================================

function businessOpportunities(business) {
  const actions = [];

  if (business.overdue.length > 0) {
    actions.push([
      "Service Operations",
      `${business.overdue.length} overdue jobs`,
      "Review workload and resolve delayed jobs.",
      "High"
    ]);
  }

  if (business.repeatJobs.length > 0) {
    actions.push([
      "Service Quality",
      `${business.repeatJobs.length} repeat complaints`,
      "Investigate root causes before offering more services.",
      "High"
    ]);
  }

  if (
    business.revenue > 0 &&
    business.serviceExpenses / business.revenue > 0.35
  ) {
    actions.push([
      "Expense Control",
      "Direct service expenses exceed 35% of revenue",
      "Review material costs, supplier pricing and service charges.",
      "Medium"
    ]);
  }

  if (business.estimatedProfit < 0) {
    actions.push([
      "Profitability",
      "Recorded expenses exceed service revenue",
      "Review job pricing, operating costs and service efficiency.",
      "High"
    ]);
  }

  if (
    business.attendance.length &&
    business.attendanceRate < 85
  ) {
    actions.push([
      "Workforce",
      `Attendance rate: ${business.attendanceRate.toFixed(1)}%`,
      "Review staff availability and shift planning.",
      "Medium"
    ]);
  }

  if (business.inactiveCustomers.length > 0) {
    actions.push([
      "Customer Follow-up",
      `${business.inactiveCustomers.length} customers without recent service`,
      "Check maintenance needs and collect genuine feedback.",
      "Medium"
    ]);
  }

  areaPerformance(business).forEach((area) => {
    if (area.customers >= 10) {
      actions.push([
        `${area.area} - ${area.category}`,
        `${area.customers} distinct customers`,
        `Validate local demand. ${area.opportunity}`,
        "Opportunity"
      ]);
    }

    if (area.repeats >= 3 && area.repeatRate >= 25) {
      actions.push([
        `${area.area} - Service Quality`,
        `${area.repeatRate.toFixed(1)}% repeat complaints`,
        "Check recurring faults, repair quality and replacement parts.",
        "High"
      ]);
    }
  });

  return actions;
}

// ==========================================
// COMMON REPORT TABLE STRUCTURE
// ==========================================

function table(title, headers, rows, moneyColumns = []) {
  return {
    title,
    headers,
    rows,
    moneyColumns
  };
}

function displayCell(value, reportTable, index) {
  if (
    reportTable.moneyColumns.includes(index) &&
    typeof value === "number"
  ) {
    return money(value);
  }

  return value ?? "—";
}

// ==========================================
// BUILD ALL REPORT SECTIONS
// ==========================================

function buildReports(business) {
  if (!business) return {};

  const b = business;

  const oldRange = previousRange(b.range);

  const previous =
    oldRange.from >= DEMO_START
      ? calculateBusiness(oldRange)
      : null;

  const performance = employeePerformance(b);
  const areas = areaPerformance(b);

  // Previous equal-length period comparison

  function comparison(label, current, old, currency = false) {
    const change =
      previous && old !== 0
        ? ((current - old) / Math.abs(old)) * 100
        : null;

    const formatter = currency ? money : String;

    return [
      label,
      previous ? formatter(old) : "Not available",
      formatter(current),
      change === null
        ? "—"
        : `${change > 0 ? "+" : ""}${change.toFixed(1)}%`
    ];
  }

  const overview = [
    table(
      "Executive Summary",
      ["Business Indicator", "Value"],
      [
        ["Total Employees", EMPLOYEES.length],
        ["Total Registered Jobs", b.jobs.length],
        ["Completed Jobs", b.completed.length],
        ["Pending Jobs", b.pending.length],
        ["Overdue Jobs", b.overdue.length],
        ["Repeat Complaints", b.repeatJobs.length],
        ["Completion Rate", `${b.completionRate.toFixed(1)}%`],
        [
          "Average Completion Time",
          b.completed.length
            ? duration(b.averageCompletionTime)
            : "—"
        ],
        ["Service Revenue", money(b.revenue)],
        ["Total Expenses", money(b.totalExpenses)],
        ["Estimated Profit", money(b.estimatedProfit)],
        ["New Customers", b.newCustomers.length],
        ["Returning Customers", b.returningCustomers.length],
        ["Attendance Rate", `${b.attendanceRate.toFixed(1)}%`]
      ]
    ),

    table(
      "Previous Period Comparison",
      ["Metric", "Previous Period", "Selected Period", "Change"],
      [
        comparison(
          "Revenue",
          b.revenue,
          previous?.revenue || 0,
          true
        ),
        comparison(
          "Expenses",
          b.totalExpenses,
          previous?.totalExpenses || 0,
          true
        ),
        comparison(
          "Completed Jobs",
          b.completed.length,
          previous?.completed.length || 0
        ),
        comparison(
          "Pending Jobs",
          b.pending.length,
          previous?.pending.length || 0
        ),
        comparison(
          "New Customers",
          b.newCustomers.length,
          previous?.newCustomers.length || 0
        ),
        comparison(
          "Repeat Complaints",
          b.repeatJobs.length,
          previous?.repeatJobs.length || 0
        )
      ]
    )
  ];

  const employees = [
    table(
      "Employee Performance",
      [
        "Employee ID",
        "Name",
        "Department",
        "Assigned",
        "Completed",
        "Pending",
        "Overdue",
        "Repeat Complaints",
        "Avg. Time",
        "Completion Rate"
      ],
      performance.map((employee) => [
        employee.id,
        employee.name,
        employee.department,
        employee.assigned,
        employee.completed,
        employee.pending,
        employee.overdue,
        employee.repeat,
        employee.completed
          ? duration(employee.averageTime)
          : "—",
        employee.assigned
          ? `${employee.rate.toFixed(1)}%`
          : "—"
      ])
    )
  ];

  const jobs = [
    table(
      "Job Summary",
      ["Indicator", "Total"],
      [
        ["Registered Jobs", b.jobs.length],
        ["Completed", b.completed.length],
        ["Pending", b.pending.length],
        ["Overdue (within pending)", b.overdue.length],
        ["Phone Complaints", b.phoneJobs],
        ["Online Complaints", b.onlineJobs],
        ["Repeat Complaints", b.repeatJobs.length]
      ]
    ),

    table(
      "Detailed Job Records",
      [
        "Ticket ID",
        "Date",
        "Customer",
        "Area",
        "Complaint",
        "Technician",
        "Source",
        "Status",
        "Repeat"
      ],
      [...b.jobs].reverse().map((job) => [
        job.ticketId,
        formatDate(job.date),
        job.customerId,
        job.area,
        job.category,
        job.technician,
        job.source,
        getJobStatus(job, b.range.to),
        job.repeatComplaint ? "Yes" : "No"
      ])
    )
  ];

  const attendance = [
    table(
      "Employee Attendance Summary",
      [
        "Employee",
        "Department",
        "Present",
        "Absent",
        "Leave",
        "Late",
        "Working Hours",
        "Overtime"
      ],
      EMPLOYEES.map((employee) => {
        const records = b.attendance.filter(
          (item) => item.employeeId === employee.id
        );

        return [
          employee.name,
          employee.department,
          records.filter(isPresent).length,
          records.filter((r) => r.status === "Absent").length,
          records.filter((r) => r.status === "On Leave").length,
          records.filter((r) => r.status === "Late").length,
          duration(sum(records, "workedMinutes")),
          duration(sum(records, "overtime"))
        ];
      })
    ),

    table(
      "Daily Attendance Records",
      [
        "Date",
        "Employee ID",
        "Employee",
        "Department",
        "Status",
        "Working Hours",
        "Overtime"
      ],
      [...b.attendance].reverse().map((record) => [
        formatDate(record.date),
        record.employeeId,
        record.name,
        record.department,
        record.status,
        duration(record.workedMinutes),
        duration(record.overtime)
      ])
    )
  ];

  const expenses = [
    table(
      "Expense Summary",
      ["Expense Category", "Amount"],
      [
        ["Equipment and Materials", b.equipmentExpenses],
        ["Travel Expenses", b.travelExpenses],
        ["Employee Salary Allocation", b.salaryExpenses],
        ["Rent Allocation", b.rentExpenses],
        ["Administrative Expenses", b.adminExpenses],
        ["Total Expenses", b.totalExpenses]
      ],
      [1]
    ),

    table(
      "Service Expense Records",
      [
        "Expense ID",
        "Job ID",
        "Date",
        "Technician",
        "Equipment / Item",
        "Purpose",
        "Qty",
        "Unit Price",
        "Amount",
        "Approval"
      ],
      [...b.expenses].reverse().map((item) => [
        item.id,
        item.ticketId,
        formatDate(item.date),
        item.technician,
        item.item,
        item.purpose,
        item.quantity,
        item.unitPrice,
        item.amount,
        item.approval
      ]),
      [7, 8]
    )
  ];

  const financialDates = [
    ...new Set([
      ...b.revenueJobs.map((job) => job.completedOn),
      ...b.expenses.map((item) => item.date),
      ...DATA.operatingCosts
        .filter((item) => inRange(item.date, b.range))
        .map((item) => item.date)
    ])
  ].sort().reverse();

  const profit = [
    table(
      "Revenue and Profit Statement",
      ["Financial Indicator", "Amount"],
      [
        ["Completed Service Revenue", b.revenue],
        ["Equipment Expenses", b.equipmentExpenses],
        ["Travel Expenses", b.travelExpenses],
        ["Service Profit", b.serviceProfit],
        ["Salary Allocation", b.salaryExpenses],
        ["Rent Allocation", b.rentExpenses],
        ["Administration Expenses", b.adminExpenses],
        ["Total Expenses", b.totalExpenses],
        ["Estimated Profit Before Tax", b.estimatedProfit]
      ],
      [1]
    ),

    table(
      "Daily Profit Records",
      ["Date", "Revenue", "Total Expenses", "Estimated Profit"],
      financialDates.map((date) => {
        const daily = calculateBusiness({
          from: date,
          to: date
        });

        return [
          formatDate(date),
          daily.revenue,
          daily.totalExpenses,
          daily.estimatedProfit
        ];
      }),
      [1, 2, 3]
    ),

    table(
      "Completed Service Earnings",
      ["Job ID", "Completion Date", "Service", "Revenue"],
      b.revenueJobs.map((job) => [
        job.ticketId,
        formatDate(job.completedOn),
        job.category,
        job.serviceCharge
      ]),
      [3]
    )
  ];

  const customers = [
    table(
      "Customer Summary",
      ["Customer Indicator", "Total"],
      [
        ["New Customers", b.newCustomers.length],
        ["Returning Customers", b.returningCustomers.length],
        ["Inactive for 60+ Days", b.inactiveCustomers.length]
      ]
    ),

    table(
      "New Customers",
      ["Customer ID", "Name", "Area", "First Service"],
      b.newCustomers.map((customer) => [
        customer.id,
        customer.name,
        customer.area,
        formatDate(customer.firstSeen)
      ])
    ),

    table(
      "Returning Customers",
      ["Customer ID", "Name", "Area", "First Service"],
      b.returningCustomers.map((customer) => [
        customer.id,
        customer.name,
        customer.area,
        formatDate(customer.firstSeen)
      ])
    ),

    table(
      "Customer Follow-up",
      ["Customer ID", "Area", "Last Activity", "Reason"],
      b.inactiveCustomers.map((customer) => [
        customer.id,
        customer.area,
        formatDate(customer.lastVisit),
        "Not confirmed - follow-up required"
      ])
    )
  ];

  const areaReports = [
    table(
      "Area-wise Service Demand",
      [
        "Area",
        "Pincode",
        "Complaint Type",
        "Total Complaints",
        "Unique Customers",
        "Repeat Complaints",
        "Repeat Rate",
        "Demand"
      ],
      areas.map((area) => [
        area.area,
        area.pincode,
        area.category,
        area.total,
        area.customers,
        area.repeats,
        `${area.repeatRate.toFixed(1)}%`,
        area.demand
      ])
    )
  ];

  const growth = [
    table(
      "Business Improvement Opportunities",
      ["Business Area", "Observation", "Suggested Action", "Priority"],
      businessOpportunities(b)
    )
  ];

  return {
    overview,
    employees,
    jobs,
    attendance,
    expenses,
    profit,
    customers,
    areas: areaReports,
    growth
  };
}

// ==========================================
// REPORT PERIOD SELECTOR
// ==========================================

function PeriodFields({ value, onChange }) {
  function update(field, inputValue) {
    onChange({
      ...value,
      [field]: inputValue
    });
  }

  return (
    <div className="br-period-fields">

      <label className="br-field">
        <span>Reporting Period</span>

        <select
          value={value.mode}
          onChange={(e) => update("mode", e.target.value)}
        >
          <option value="daily">Daily Report</option>
          <option value="weekly">Weekly Report</option>
          <option value="monthly">Monthly Report</option>
          <option value="yearly">Yearly Report</option>
          <option value="custom">Custom Date Range</option>
        </select>
      </label>

      {value.mode === "daily" && (
        <label className="br-field">
          <span>Select Date</span>
          <input
            type="date"
            value={value.date}
            max={TODAY}
            onChange={(e) => update("date", e.target.value)}
          />
        </label>
      )}

      {value.mode === "weekly" && (
        <label className="br-field">
          <span>Week Starting Date</span>
          <input
            type="date"
            value={value.week}
            max={TODAY}
            onChange={(e) => update("week", e.target.value)}
          />
        </label>
      )}

      {value.mode === "monthly" && (
        <label className="br-field">
          <span>Select Month</span>
          <input
            type="month"
            value={value.month}
            max={TODAY.slice(0, 7)}
            onChange={(e) => update("month", e.target.value)}
          />
        </label>
      )}

      {value.mode === "yearly" && (
        <label className="br-field">
          <span>Select Year</span>
          <input
            type="number"
            min="2000"
            max={TODAY.slice(0, 4)}
            value={value.year}
            onChange={(e) => update("year", e.target.value)}
          />
        </label>
      )}

      {value.mode === "custom" && (
        <>
          <label className="br-field">
            <span>From Date</span>
            <input
              type="date"
              value={value.from}
              max={TODAY}
              onChange={(e) => update("from", e.target.value)}
            />
          </label>

          <label className="br-field">
            <span>To Date</span>
            <input
              type="date"
              value={value.to}
              min={value.from}
              max={TODAY}
              onChange={(e) => update("to", e.target.value)}
            />
          </label>
        </>
      )}

    </div>
  );
}

// ==========================================
// REUSABLE SEARCHABLE REPORT TABLE
// ==========================================

function ReportTable({ reportTable, preview = false }) {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const pageSize = preview ? 5 : 10;

  const records = reportTable.rows.filter((row) =>
    row.some((value) =>
      String(value)
        .toLowerCase()
        .includes(search.toLowerCase().trim())
    )
  );

  const totalPages = Math.max(
    1,
    Math.ceil(records.length / pageSize)
  );

  const activePage = Math.min(page, totalPages);

  const visibleRows = records.slice(
    (activePage - 1) * pageSize,
    activePage * pageSize
  );

  return (
    <section className="br-table-panel">

      <div className="br-section-header">

        <div>
          <h3>{reportTable.title}</h3>
          <p>{records.length} records</p>
        </div>

        {!preview && reportTable.rows.length > 10 && (
          <div className="br-search">
            <Search size={17} />

            <input
              type="search"
              placeholder="Search records..."
              aria-label={`Search ${reportTable.title}`}
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
          </div>
        )}

      </div>

      <div className="br-table-wrapper">

        <table className="br-table">

          <thead>
            <tr>
              {reportTable.headers.map((header, index) => (
                <th key={index}>{header}</th>
              ))}
            </tr>
          </thead>

          <tbody>

            {visibleRows.length ? (
              visibleRows.map((row, rowIndex) => (
                <tr key={rowIndex}>

                  {row.map((value, columnIndex) => (
                    <td
                      key={columnIndex}
                      className={
                        reportTable.moneyColumns.includes(columnIndex)
                          ? "br-money-cell"
                          : ""
                      }
                    >
                      {displayCell(value, reportTable, columnIndex)}
                    </td>
                  ))}

                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan={reportTable.headers.length}
                  className="br-empty"
                >
                  No records available.
                </td>
              </tr>
            )}

          </tbody>

        </table>

      </div>

      {preview && records.length > pageSize && (
        <p className="br-preview-note">
          Showing first {pageSize} records.
          Download includes all {records.length} records.
        </p>
      )}

      {!preview && totalPages > 1 && (
        <div className="br-pagination">

          <span>
            Page {activePage} of {totalPages}
          </span>

          <div>

            <button
              type="button"
              disabled={activePage === 1}
              onClick={() => setPage(activePage - 1)}
            >
              <ChevronLeft size={16} />
              Previous
            </button>

            <button
              type="button"
              disabled={activePage === totalPages}
              onClick={() => setPage(activePage + 1)}
            >
              Next
              <ChevronRight size={16} />
            </button>

          </div>

        </div>
      )}

    </section>
  );
}

// ==========================================
// SELECT REPORT CONTENT FOR EXPORT
// ==========================================

function selectReportTables(reportData, reportType) {
  if (reportType === "all") {
    return REPORTS.flatMap(
      (report) => reportData[report.id] || []
    );
  }

  return reportData[reportType] || [];
}

function exportMetadata(range, title) {
  return [
    ["Company", "WorkSync"],
    ["Report", title],
    ["From Date", range.from],
    ["To Date", range.to],
    ["Generated On", TODAY],
    ["Data Source", "Demonstration records"],
    [
      "Coverage",
      coverageMessage(range) || "Selected period available"
    ],
    [
      "Profit Basis",
      "Revenue less recorded expenses, before tax"
    ]
  ];
}

// ==========================================
// PDF DOWNLOAD
// ==========================================

function exportPDF(tables, range, title) {
  const doc = new jsPDF({
    orientation: "landscape",
    unit: "mm",
    format: "a4"
  });

  function heading(section) {
    doc.setFillColor(17, 24, 39);
    doc.rect(0, 0, 297, 27, "F");

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(19);
    doc.text("WorkSync", 14, 12);

    doc.setFontSize(10);
    doc.text(section, 14, 21);

    doc.setTextColor(71, 85, 105);
    doc.setFontSize(10);

    doc.text(
      `Reporting Period: ${rangeLabel(range)}`,
      14,
      35
    );

    doc.text(
      "Demo data | Internal Management Report",
      14,
      42
    );
  }

  function drawTable(headers, rows) {
    autoTable(doc, {
      startY: 48,
      head: [headers],
      body: rows,
      theme: "grid",
      margin: {
        top: 15,
        bottom: 15,
        left: 14,
        right: 14
      },
      styles: {
        fontSize: 8,
        cellPadding: 3,
        overflow: "linebreak"
      },
      headStyles: {
        fillColor: [30, 41, 59],
        textColor: [255, 255, 255]
      },
      alternateRowStyles: {
        fillColor: [248, 250, 252]
      }
    });
  }

  heading(title);

  drawTable(
    ["Report Information", "Details"],
    exportMetadata(range, title)
  );

  tables.forEach((item) => {
    doc.addPage();

    heading(item.title);

    const rows = item.rows.map((row) =>
      row.map((value, index) =>
        String(displayCell(value, item, index))
          .replaceAll("₹", "INR ")
          .replaceAll("—", "-")
      )
    );

    drawTable(item.headers, rows);
  });

  const pages = doc.internal.getNumberOfPages();

  for (let page = 1; page <= pages; page++) {
    doc.setPage(page);

    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);

    doc.text(
      `WorkSync | Internal Management Report | Page ${page} of ${pages}`,
      14,
      203
    );
  }

  doc.save(
    `WorkSync-${title.replaceAll(" ", "-")}-${range.from}-to-${range.to}.pdf`
  );
}

// ==========================================
// EXCEL DOWNLOAD
// ==========================================

function exportExcel(tables, range, title) {
  const workbook = XLSX.utils.book_new();

  const info = XLSX.utils.aoa_to_sheet([
    ["Report Information", "Details"],
    ...exportMetadata(range, title)
  ]);

  info["!cols"] = [
    { wch: 24 },
    { wch: 60 }
  ];

  XLSX.utils.book_append_sheet(
    workbook,
    info,
    "Report Information"
  );

  tables.forEach((item, index) => {
    const sheet = XLSX.utils.aoa_to_sheet([
      item.headers,
      ...item.rows
    ]);

    sheet["!cols"] = item.headers.map(
      (header, column) => ({
        wch: Math.min(
          65,
          Math.max(
            header.length + 3,
            ...item.rows.map(
              (row) => String(row[column] ?? "").length + 2
            )
          )
        )
      })
    );

    // Keep financial detail columns numeric in Excel

    item.moneyColumns.forEach((column) => {
      item.rows.forEach((row, rowIndex) => {
        const address = XLSX.utils.encode_cell({
          r: rowIndex + 1,
          c: column
        });

        if (sheet[address] && typeof row[column] === "number") {
          sheet[address].z = '"INR "#,##0.00';
        }
      });
    });

    const sheetName =
      `${index + 1} ${item.title}`.slice(0, 31);

    XLSX.utils.book_append_sheet(
      workbook,
      sheet,
      sheetName
    );
  });

  XLSX.writeFile(
    workbook,
    `WorkSync-${title.replaceAll(" ", "-")}-${range.from}-to-${range.to}.xlsx`
  );
}

// ==========================================
// DOWNLOAD CONFIGURATION POPUP
// ==========================================

function DownloadDialog({
  initialPeriod,
  initialReport,
  onClose
}) {
  const dialogRef = useRef(null);

  const [reportType, setReportType] =
    useState(initialReport);

  const [period, setPeriod] =
    useState({ ...initialPeriod });

  const [format, setFormat] = useState("pdf");
  const [preview, setPreview] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const dialog = dialogRef.current;

    dialog.showModal();

    return () => {
      if (dialog.open) dialog.close();
    };
  }, []);

  const range = useMemo(
    () => getRange(period),
    [period]
  );

  const business = useMemo(
    () => calculateBusiness(range),
    [range]
  );

  const reportData = useMemo(
    () => buildReports(business),
    [business]
  );

  const tables = selectReportTables(
    reportData,
    reportType
  );

  const valid =
    range &&
    range.to >= DEMO_START;

  const title =
    reportType === "all"
      ? "Complete Business Report"
      : REPORTS.find(
          (report) => report.id === reportType
        )?.title || "Business Report";

  function downloadReport() {
    if (!valid) return;

    try {
      setError("");

      if (format === "pdf") {
        exportPDF(tables, range, title);
      } else {
        exportExcel(tables, range, title);
      }
    } catch (err) {
      console.error(err);

      setError(
        "Unable to generate the report. Please try again."
      );
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className="br-dialog"
      aria-labelledby="br-download-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
    >

      <div className="br-dialog-layout">

        <div className="br-dialog-header">

          <div className="br-dialog-heading">

            <div className="br-dialog-icon">
              <Download size={24} />
            </div>

            <div>
              <h2 id="br-download-title">
                Download Report
              </h2>

              <p>Customize your business report.</p>
            </div>

          </div>

          <button
            type="button"
            className="br-close-btn"
            aria-label="Close report dialog"
            onClick={onClose}
          >
            <X size={22} />
          </button>

        </div>

        <div className="br-dialog-body">

          <label className="br-field">

            <span>Report Type</span>

            <select
              value={reportType}
              onChange={(e) => {
                setReportType(e.target.value);
                setPreview(false);
              }}
            >
              <option value="all">
                Complete Business Report
              </option>

              {REPORTS.map((report) => (
                <option
                  key={report.id}
                  value={report.id}
                >
                  {report.title}
                </option>
              ))}
            </select>

          </label>

          <PeriodFields
            value={period}
            onChange={(value) => {
              setPeriod(value);
              setPreview(false);
            }}
          />

          <div className="br-download-period">

            <CalendarDays size={18} />

            <span>{rangeLabel(range)}</span>

          </div>

          {coverageMessage(range) && (
            <p className="br-warning">
              {coverageMessage(range)}
            </p>
          )}

          <h3 className="br-format-title">
            Select File Format
          </h3>

          <div className="br-format-grid">

            <button
              type="button"
              className={`br-format-card ${
                format === "pdf" ? "selected" : ""
              }`}
              onClick={() => setFormat("pdf")}
              aria-pressed={format === "pdf"}
            >

              <FileText size={30} className="br-pdf-icon" />

              <strong>PDF Document</strong>

              <small>Professional printable report</small>

              <span>.pdf</span>

            </button>

            <button
              type="button"
              className={`br-format-card ${
                format === "excel" ? "selected" : ""
              }`}
              onClick={() => setFormat("excel")}
              aria-pressed={format === "excel"}
            >

              <FileSpreadsheet
                size={30}
                className="br-excel-icon"
              />

              <strong>Excel Workbook</strong>

              <small>Editable spreadsheet records</small>

              <span>.xlsx</span>

            </button>

          </div>

          <div className="br-download-summary">

            <h4>Report Summary</h4>

            <div>
              <span>Selected Report</span>
              <strong>{title}</strong>
            </div>

            <div>
              <span>Report Sections</span>
              <strong>{tables.length}</strong>
            </div>

            <div>
              <span>File Format</span>
              <strong>
                {format === "pdf" ? "PDF" : "Excel"}
              </strong>
            </div>

          </div>

          {preview && valid && (
            <div className="br-export-preview">

              <h3>Report Preview</h3>

              {tables.map((item) => (
                <ReportTable
                  key={item.title}
                  reportTable={item}
                  preview
                />
              ))}

            </div>
          )}

          {error && (
            <p className="br-error">{error}</p>
          )}

          <div className="br-information">

            <ShieldCheck size={19} />

            <p>
              Reports contain copies of business records.
              Editing a downloaded Excel file does not
              modify the WorkSync database.
            </p>

          </div>

        </div>

        <div className="br-dialog-footer">

          <button
            type="button"
            className="br-secondary-btn"
            onClick={onClose}
          >
            Cancel
          </button>

          <button
            type="button"
            className="br-secondary-btn"
            disabled={!valid}
            onClick={() => setPreview(!preview)}
          >
            <Eye size={17} />
            {preview ? "Hide Preview" : "Preview"}
          </button>

          <button
            type="button"
            className="br-primary-btn"
            disabled={!valid}
            onClick={downloadReport}
          >
            <Download size={17} />

            Download {format === "pdf" ? "PDF" : "Excel"}

          </button>

        </div>

      </div>

    </dialog>
  );
}

// ==========================================
// MAIN REPORTS PAGE
// ==========================================

function Reports() {
  const [period, setPeriod] =
    useState(defaultPeriod);

  const [activeReport, setActiveReport] =
    useState("overview");

  const [downloadType, setDownloadType] =
    useState(null);

  const range = useMemo(
    () => getRange(period),
    [period]
  );

  const business = useMemo(
    () => calculateBusiness(range),
    [range]
  );

  const reportData = useMemo(
    () => buildReports(business),
    [business]
  );

  const currentReport = REPORTS.find(
    (report) => report.id === activeReport
  );

  const b = business;

  const stats = b ? [
    {
      title: "Total Jobs",
      value: b.jobs.length,
      icon: Briefcase,
      description: "Registered service requests"
    },
    {
      title: "Completed Jobs",
      value: b.completed.length,
      icon: CircleCheck,
      description: "Successfully completed"
    },
    {
      title: "Pending Jobs",
      value: b.pending.length,
      icon: Clock,
      description: `${b.overdue.length} overdue jobs`
    },
    {
      title: "Service Revenue",
      value: money(b.revenue),
      icon: IndianRupee,
      description: "Completed service earnings"
    },
    {
      title: "Total Expenses",
      value: money(b.totalExpenses),
      icon: Receipt,
      description: "Service and operating expenses"
    },
    {
      title: "Estimated Profit",
      value: money(b.estimatedProfit),
      icon: TrendingUp,
      description: "Profit before tax",
      profit: true
    },
    {
      title: "Total Employees",
      value: EMPLOYEES.length,
      icon: Users,
      description: "Registered workforce"
    },
    {
      title: "New Customers",
      value: b.newCustomers.length,
      icon: UserPlus,
      description: "First recorded service"
    },
    {
      title: "Attendance Rate",
      value: b.attendance.length
        ? `${b.attendanceRate.toFixed(1)}%`
        : "—",
      icon: CalendarCheck,
      description: "Selected reporting period"
    }
  ] : [];

  return (
    <div className="admin-layout">

      <AdminSidebar />

      <main className="admin-content business-reports">

        {/* PAGE HEADER */}

        <div className="br-header">

          <div>

            <span className="br-breadcrumb">
              Management / Business Reports
            </span>

            <h1>Business Reports</h1>

            <p>
              Understand business performance,
              manage expenses and identify growth opportunities.
            </p>

          </div>

          <button
            type="button"
            className="br-primary-btn"
            onClick={() => setDownloadType("all")}
          >
            <Download size={18} />
            Download Report
          </button>

        </div>

        {/* REPORT PERIOD CONFIGURATION */}

        <section className="br-panel br-filter-panel">

          <div className="br-section-header">

            <div>
              <h2>Reporting Period</h2>
              <p>Select the period you want to analyse.</p>
            </div>

            <button
              type="button"
              className="br-secondary-btn"
              onClick={() => setPeriod(defaultPeriod())}
            >
              <RefreshCw size={16} />
              Reset
            </button>

          </div>

          <PeriodFields
            value={period}
            onChange={setPeriod}
          />

          <div className="br-period-info">

            <CalendarDays size={18} />

            <span>{rangeLabel(range)}</span>

            <span className="br-demo-label">
              Demo Data
            </span>

          </div>

          {coverageMessage(range) && (
            <p className="br-warning">
              {coverageMessage(range)}
            </p>
          )}

        </section>

        {/* EXECUTIVE SUMMARY */}

        {b && (

          <div className="br-stats-grid">

            {stats.map((item) => (

              <div
                className={`br-stat-card ${
                  item.profit ? "br-profit-card" : ""
                }`}
                key={item.title}
              >

                <div className="br-stat-top">

                  <span>{item.title}</span>

                  <div className="br-stat-icon">
                    <item.icon size={22} />
                  </div>

                </div>

                <h2>{item.value}</h2>

                <p>{item.description}</p>

              </div>

            ))}

          </div>

        )}

        {/* AVAILABLE REPORTS */}

        <section className="br-panel br-report-panel">

          <div className="br-section-header">

            <div>

              <h2>Available Reports</h2>

              <p>
                Select a report to view detailed business records.
              </p>

            </div>

            <FileText size={22} />

          </div>

          <div className="br-report-menu">

            {REPORTS.map((report) => (

              <button
                type="button"
                className={`br-report-menu-item ${
                  activeReport === report.id
                    ? "active"
                    : ""
                }`}
                key={report.id}
                onClick={() => setActiveReport(report.id)}
                aria-pressed={activeReport === report.id}
              >

                <div className="br-report-icon">
                  <report.icon size={22} />
                </div>

                <div className="br-report-text">

                  <strong>{report.title}</strong>

                  <small>{report.description}</small>

                </div>

                <ChevronRight
                  size={18}
                  className="br-report-arrow"
                />

              </button>

            ))}

          </div>

        </section>

        {/* SELECTED REPORT */}

        <section className="br-panel br-details-panel">

          <div className="br-selected-header">

            <div className="br-selected-title">

              <div className="br-selected-icon">
                {currentReport && (
                  <currentReport.icon size={24} />
                )}
              </div>

              <div>
                <h2>{currentReport?.title}</h2>
                <p>{rangeLabel(range)}</p>
              </div>

            </div>

            <button
              type="button"
              className="br-secondary-btn"
              onClick={() => setDownloadType(activeReport)}
            >
              <Download size={17} />
              Export This Report
            </button>

          </div>

          {activeReport === "overview" && range && (
            <p className="br-report-note">
              Comparison uses the preceding period of the
              same number of days:
              {" "}{rangeLabel(previousRange(range))}.
            </p>
          )}

          {activeReport === "profit" && (
            <p className="br-report-note">
              Profit is an estimate based on completed
              service revenue and recorded expenses,
              before tax. Pending jobs are not revenue.
            </p>
          )}

          {activeReport === "areas" && (
            <p className="br-report-note">
              Demand is based on distinct customers.
              Repeat complaints from the same customer
              within 30 days are treated separately
              as potential service quality issues.
            </p>
          )}

          {activeReport === "attendance" && (
            <p className="br-report-note">
              Present totals include late arrivals.
              Late arrivals are a subset of present records.
            </p>
          )}

          {activeReport === "customers" && (
            <p className="br-report-note">
              Inactivity means no recorded service request
              for 60 days or more. It does not automatically
              mean that a customer has left the company.
            </p>
          )}

          {activeReport === "jobs" && (
            <p className="br-report-note">
              Job totals are based on registration date.
              Completion and overdue status are evaluated
              as of the reporting end date.
            </p>
          )}

          {activeReport === "growth" && (
            <p className="br-report-note">
              Suggestions are generated using predefined
              business rules, not AI. Validate demand
              before making business investments.
            </p>
          )}

          {range ? (

            (reportData[activeReport] || []).map((item) => (

              <ReportTable
                key={`${activeReport}-${item.title}-${range.from}-${range.to}`}
                reportTable={item}
              />

            ))

          ) : (

            <div className="br-empty">
              Please select a valid reporting period.
            </div>

          )}

        </section>

        {/* READ-ONLY INFORMATION */}

        <div className="br-information br-page-information">

          <ShieldCheck size={21} />

          <div>

            <strong>Internal Management Reports</strong>

            <p>
              Reports are read-only.
              Actual employee, attendance, complaint,
              billing and expense information will be
              connected through Spring Boot and MySQL.
            </p>

          </div>

        </div>

      </main>

      {/* DOWNLOAD REPORT POPUP */}

      {downloadType !== null && (
        <DownloadDialog
          initialPeriod={period}
          initialReport={downloadType}
          onClose={() => setDownloadType(null)}
        />
      )}

    </div>
  );
}

export default Reports;