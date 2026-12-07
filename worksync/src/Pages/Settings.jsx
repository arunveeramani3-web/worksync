import { useState } from "react";
import AdminSidebar from "../components/AdminSidebar";

import {
  Building2,
  ShieldCheck,
  Users,
  Settings2,
  ClipboardList,
  CalendarClock,
  Receipt,
  FileText,
  Bell,
  History,
  Save,
  RotateCcw,
  CheckCircle,
  ChevronRight,
  Plus,
  Trash2,
  Upload,
  Info
} from "lucide-react";

// SETTINGS MENU

const SECTIONS = [
  { id: "company", title: "Company Profile", icon: Building2 },
  { id: "account", title: "Account & Security", icon: ShieldCheck },
  { id: "roles", title: "Roles & Permissions", icon: Users },
  { id: "services", title: "Service Configuration", icon: Settings2 },
  { id: "assignment", title: "Job Assignment", icon: ClipboardList },
  { id: "attendance", title: "Attendance Settings", icon: CalendarClock },
  { id: "expenses", title: "Expense Management", icon: Receipt },
  { id: "reports", title: "Report Settings", icon: FileText },
  { id: "notifications", title: "Notifications", icon: Bell },
  { id: "activity", title: "Activity Logs", icon: History }
];

// DEFAULT SETTINGS

const DEFAULT_SETTINGS = {
  company: {
    name: "WorkSync",
    email: "",
    phone: "",
    address: "",
    city: "Coimbatore",
    pincode: "",
    website: "",
    logo: ""
  },

  account: {
    name: "Administrator",
    email: "",
    phone: "",
    sessionTimeout: 30
  },

  roles: {
    "Customer Care": ["Register Complaints", "View Jobs"],
    Dispatcher: ["View Jobs", "Assign Jobs"],
    Technician: ["View Jobs", "Update Job Status", "Submit Expenses"],
    Customer: ["Register Complaints", "View Jobs"]
  },

  services: [
    {
      id: 1,
      name: "Network Service",
      charge: 500,
      deadline: 24,
      active: true
    },
    {
      id: 2,
      name: "Hardware Service",
      charge: 800,
      deadline: 48,
      active: true
    },
    {
      id: 3,
      name: "Software Service",
      charge: 600,
      deadline: 24,
      active: true
    },
    {
      id: 4,
      name: "Electrical Service",
      charge: 700,
      deadline: 24,
      active: true
    }
  ],

  assignment: {
    autoAssignment: true,
    matchDepartment: true,
    matchLocation: true,
    checkAvailability: true,
    balanceWorkload: true,
    maxJobs: 5,
    waitingQueue: true,
    technicianAcceptance: true,
    gpsArrival: true,
    arrivalRadius: 100,
    customerOTP: true
  },

  attendance: {
    shiftStart: "09:00",
    shiftEnd: "18:00",
    breakMinutes: 60,
    graceMinutes: 15,
    weeklyOff: "Sunday",
    overtime: true,
    leaveApproval: true,
    gpsAttendance: false
  },

  expenses: {
    expenseApproval: true,
    billRequired: true,
    equipmentLimit: 5000,
    travelLimit: 1000,
    allowTravel: true,
    allowEquipment: true,
    allowOtherExpenses: false
  },

  reports: {
    revenueTarget: 500000,
    completionTarget: 95,
    attendanceTarget: 90,
    repeatComplaintDays: 30,
    customerInactiveDays: 60,
    areaDemandThreshold: 10,
    expenseRatio: 35,
    enableOpportunities: true
  },

  notifications: {
    newComplaint: true,
    jobAssigned: true,
    overdueJob: true,
    jobCompleted: true,
    repeatComplaint: true,
    employeeAbsent: true,
    leaveRequest: true,
    expenseRequest: true,
    monthlyReport: true,
    emailNotifications: false,
    smsNotifications: false
  }
};

const PERMISSIONS = [
  "Register Complaints",
  "View Jobs",
  "Assign Jobs",
  "Update Job Status",
  "Manage Employees",
  "Manage Attendance",
  "Submit Expenses",
  "Approve Expenses",
  "View Reports",
  "Export Reports",
  "Manage Settings"
];

// REUSABLE INPUT COMPONENT

function Field({
  label,
  value,
  onChange,
  type = "text",
  min,
  max,
  placeholder,
  help,
  options
}) {
  return (
    <label className="st-field">
      <span>{label}</span>

      {options ? (
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
        >
          {options.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      ) : (
        <input
          type={type}
          value={value}
          min={min}
          max={max}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
        />
      )}

      {help && <small>{help}</small>}
    </label>
  );
}

// REUSABLE TOGGLE SWITCH

function Toggle({ title, description, checked, onChange }) {
  return (
    <div className="st-toggle-row">
      <div className="st-toggle-text">
        <strong>{title}</strong>
        <p>{description}</p>
      </div>

      <button
        type="button"
        role="switch"
        aria-label={title}
        aria-checked={checked}
        className={`st-switch ${checked ? "enabled" : ""}`}
        onClick={() => onChange(!checked)}
      >
        <span />
      </button>
    </div>
  );
}

// COMMON SETTINGS GROUP

function Group({ title, description, children }) {
  return (
    <section className="st-group">
      <div className="st-group-heading">
        <h3>{title}</h3>
        {description && <p>{description}</p>}
      </div>

      {children}
    </section>
  );
}

// MAIN SETTINGS COMPONENT

function Settings() {
  const [active, setActive] = useState("company");

  const [savedSettings, setSavedSettings] = useState(
    () => structuredClone(DEFAULT_SETTINGS)
  );

  const [draft, setDraft] = useState(
    () => structuredClone(DEFAULT_SETTINGS)
  );

  const [activityLogs, setActivityLogs] = useState([]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const currentSection = SECTIONS.find(
    (section) => section.id === active
  );

  const changed =
    JSON.stringify(draft[active]) !==
    JSON.stringify(savedSettings[active]);

  function update(field, value) {
    setDraft((previous) => ({
      ...previous,
      [active]: {
        ...previous[active],
        [field]: value
      }
    }));

    setError("");
    setMessage("");
  }

  function selectSection(id) {
    setActive(id);
    setError("");
    setMessage("");
  }

  // VALIDATION

  function validate() {
    const data = draft[active];

    if (active === "company" || active === "account") {
      if (!data.name.trim()) {
        return "Name is required.";
      }

      if (
        data.email &&
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)
      ) {
        return "Enter a valid email address.";
      }

      if (data.phone && !/^\+?\d{10,15}$/.test(data.phone)) {
        return "Enter a valid contact number.";
      }

      if (
        active === "company" &&
        data.pincode &&
        !/^\d{6}$/.test(data.pincode)
      ) {
        return "Enter a valid six-digit pincode.";
      }
    }

    const limits = {
      account: [
        ["sessionTimeout", 5, 120, "Session timeout"]
      ],
      assignment: [
        ["maxJobs", 1, 50, "Maximum jobs"],
        ["arrivalRadius", 20, 1000, "Arrival radius"]
      ],
      attendance: [
        ["breakMinutes", 0, 180, "Break duration"],
        ["graceMinutes", 0, 120, "Grace period"]
      ],
      expenses: [
        ["equipmentLimit", 0, 10000000, "Equipment limit"],
        ["travelLimit", 0, 10000000, "Travel limit"]
      ],
      reports: [
        ["revenueTarget", 0, 1000000000, "Revenue target"],
        ["completionTarget", 1, 100, "Completion target"],
        ["attendanceTarget", 1, 100, "Attendance target"],
        ["repeatComplaintDays", 1, 365, "Repeat complaint period"],
        ["customerInactiveDays", 1, 3650, "Customer inactivity"],
        ["areaDemandThreshold", 1, 10000, "Area demand threshold"],
        ["expenseRatio", 1, 100, "Expense ratio"]
      ]
    };

    for (const [key, min, max, title] of limits[active] || []) {
      const value = Number(data[key]);

      if (
        data[key] === "" ||
        !Number.isFinite(value) ||
        value < min ||
        value > max
      ) {
        return `${title} must be between ${min} and ${max}.`;
      }
    }

    if (active === "attendance") {
      if (
        !data.shiftStart ||
        !data.shiftEnd ||
        data.shiftStart === data.shiftEnd
      ) {
        return "Enter valid shift timings.";
      }

      const minutes = (time) => {
        const [h, m] = time.split(":").map(Number);
        return h * 60 + m;
      };

      const shiftDuration =
        (minutes(data.shiftEnd) -
          minutes(data.shiftStart) + 1440) % 1440;

      if (Number(data.breakMinutes) >= shiftDuration) {
        return "Break duration must be shorter than the shift.";
      }
    }

    if (active === "services") {
      if (!data.length) {
        return "Add at least one service category.";
      }

      const names = data.map((service) =>
        service.name.trim().toLowerCase()
      );

      if (new Set(names).size !== names.length) {
        return "Duplicate service categories are not allowed.";
      }

      for (const service of data) {
        if (!service.name.trim()) {
          return "Service name is required.";
        }

        if (
          service.charge === "" ||
          !Number.isFinite(Number(service.charge)) ||
          Number(service.charge) < 0
        ) {
          return "Enter a valid service charge.";
        }

        if (
          service.deadline === "" ||
          !Number.isFinite(Number(service.deadline)) ||
          Number(service.deadline) < 1
        ) {
          return "Enter a valid service deadline.";
        }
      }
    }

    return "";
  }

  // SAVE SETTINGS

  function saveSettings() {
    const validationError = validate();

    if (validationError) {
      setError(validationError);
      return;
    }

    const sectionData = structuredClone(draft[active]);

    // Convert numeric input values into numbers
    if (active === "services") {
      sectionData.forEach((service) => {
        service.charge = Number(service.charge);
        service.deadline = Number(service.deadline);
      });
    } else if (active !== "roles") {
      Object.keys(sectionData).forEach((key) => {
        if (typeof DEFAULT_SETTINGS[active][key] === "number") {
          sectionData[key] = Number(sectionData[key]);
        }
      });
    }

    setSavedSettings((previous) => ({
      ...previous,
      [active]: sectionData
    }));

    setDraft((previous) => ({
      ...previous,
      [active]: structuredClone(sectionData)
    }));

    setActivityLogs((previous) => [
      {
        id: crypto.randomUUID(),
        section: currentSection.title,
        action: "Settings Updated",
        user: "Demo Administrator",
        date: new Date().toLocaleString("en-IN")
      },
      ...previous
    ]);

    setError("");
    setMessage("Settings saved successfully for this session.");
  }

  // DISCARD UNSAVED CHANGES

  function discardChanges() {
    setDraft((previous) => ({
      ...previous,
      [active]: structuredClone(savedSettings[active])
    }));

    setError("");
    setMessage("Unsaved changes discarded.");
  }

  // RESTORE DEFAULTS

  function restoreDefaults() {
    setDraft((previous) => ({
      ...previous,
      [active]: structuredClone(DEFAULT_SETTINGS[active])
    }));

    setError("");
    setMessage("Default values restored. Save to apply.");
  }

  // COMPANY LOGO UPLOAD

  function uploadLogo(e) {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
      setError("Select a PNG, JPG or WEBP image.");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setError("Logo image must be below 2 MB.");
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      setDraft((previous) => ({
        ...previous,
        company: {
          ...previous.company,
          logo: reader.result
        }
      }));
    };

    reader.onerror = () => {
      setError("Unable to read the logo image.");
    };

    setError("");
    reader.readAsDataURL(file);
  }

  // SERVICE CATEGORY MANAGEMENT

  function addService() {
    setDraft((previous) => ({
      ...previous,
      services: [
        ...previous.services,
        {
          id: crypto.randomUUID(),
          name: "",
          charge: 0,
          deadline: 24,
          active: true
        }
      ]
    }));

    setMessage("");
  }

  function updateService(id, field, value) {
    setDraft((previous) => ({
      ...previous,
      services: previous.services.map((service) =>
        service.id === id
          ? { ...service, [field]: value }
          : service
      )
    }));

    setMessage("");
    setError("");
  }

  function removeService(id) {
    setDraft((previous) => ({
      ...previous,
      services: previous.services.filter(
        (service) => service.id !== id
      )
    }));

    setMessage("");
  }

  // ROLE PERMISSIONS

  function togglePermission(role, permission) {
    setDraft((previous) => {
      const permissions = previous.roles[role];

      const updated = permissions.includes(permission)
        ? permissions.filter((item) => item !== permission)
        : [...permissions, permission];

      return {
        ...previous,
        roles: {
          ...previous.roles,
          [role]: updated
        }
      };
    });

    setMessage("");
  }

  // SHORTCUT FOR RENDERING FIELDS

  function field(key, label, options = {}) {
    return (
      <Field
        key={key}
        label={label}
        value={draft[active][key]}
        onChange={(value) => update(key, value)}
        {...options}
      />
    );
  }

  function toggle(key, title, description) {
    return (
      <Toggle
        key={key}
        title={title}
        description={description}
        checked={draft[active][key]}
        onChange={(value) => update(key, value)}
      />
    );
  }

  // SETTINGS CONTENT

  function renderContent() {
    switch (active) {
      // COMPANY PROFILE

      case "company":
        return (
          <>
            <Group
              title="Company Branding"
              description="Manage your organization identity."
            >
              <div className="st-logo-area">
                <div className="st-company-logo">
                  {draft.company.logo ? (
                    <img
                      src={draft.company.logo}
                      alt="Company logo"
                    />
                  ) : (
                    "W"
                  )}
                </div>

                <div>
                  <label className="st-upload-btn">
                    <Upload size={16} />
                    Upload Logo

                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={uploadLogo}
                    />
                  </label>

                  {draft.company.logo && (
                    <button
                      className="st-text-btn"
                      onClick={() => update("logo", "")}
                    >
                      Remove
                    </button>
                  )}

                  <p className="st-help">
                    PNG, JPG or WEBP. Maximum 2 MB.
                  </p>
                </div>
              </div>
            </Group>

            <Group title="Company Information">
              <div className="st-form-grid">
                {field("name", "Company Name")}
                {field("email", "Company Email", {
                  type: "email"
                })}
                {field("phone", "Contact Number", {
                  type: "tel"
                })}
                {field("website", "Website", {
                  placeholder: "https://example.com"
                })}
                {field("city", "City")}
                {field("pincode", "Pincode")}
              </div>

              <label className="st-field st-address">
                <span>Company Address</span>

                <textarea
                  rows={4}
                  value={draft.company.address}
                  onChange={(e) =>
                    update("address", e.target.value)
                  }
                />
              </label>
            </Group>
          </>
        );

      // ACCOUNT AND SECURITY

      case "account":
        return (
          <>
            <Group title="Administrator Profile">
              <div className="st-form-grid">
                {field("name", "Full Name")}
                {field("email", "Email Address", {
                  type: "email"
                })}
                {field("phone", "Mobile Number", {
                  type: "tel"
                })}
                {field("sessionTimeout", "Session Timeout (Minutes)", {
                  type: "number",
                  min: 5,
                  max: 120
                })}
              </div>
            </Group>

            <Group
              title="Password & Authentication"
              description="Secure access to the administration panel."
            >
              <div className="st-security-row">
                <div>
                  <strong>Change Password</strong>
                  <p>Requires backend authentication.</p>
                </div>

                <button className="st-secondary-btn" disabled>
                  Change Password
                </button>
              </div>

              <div className="st-info">
                <ShieldCheck size={20} />

                <p>
                  Password management, session expiry and secure
                  authentication will be enabled after Spring Boot
                  security integration.
                </p>
              </div>
            </Group>
          </>
        );

      // ROLES AND PERMISSIONS

      case "roles":
        return (
          <Group
            title="Access Control"
            description="Configure proposed access permissions for each role."
          >
            <div className="st-table-wrapper">
              <table className="st-table">
                <thead>
                  <tr>
                    <th>Permission</th>
                    <th>Admin</th>

                    {Object.keys(draft.roles).map((role) => (
                      <th key={role}>{role}</th>
                    ))}
                  </tr>
                </thead>

                <tbody>
                  {PERMISSIONS.map((permission) => (
                    <tr key={permission}>
                      <td>{permission}</td>

                      <td>
                        <input
                          type="checkbox"
                          checked
                          disabled
                          aria-label={`Admin ${permission}`}
                        />
                      </td>

                      {Object.keys(draft.roles).map((role) => (
                        <td key={role}>
                          <input
                            type="checkbox"
                            checked={draft.roles[role].includes(
                              permission
                            )}
                            aria-label={`${role} ${permission}`}
                            onChange={() =>
                              togglePermission(role, permission)
                            }
                          />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="st-info">
              <Info size={19} />

              <p>
                These are permission preferences only.
                Backend role-based authorization must enforce
                access and customer-specific record restrictions.
              </p>
            </div>
          </Group>
        );

      // SERVICE CONFIGURATION

      case "services":
        return (
          <Group
            title="Service Categories"
            description="Manage service pricing and expected completion time."
          >
            <div className="st-service-toolbar">
              <span>
                {draft.services.length} Service Categories
              </span>

              <button
                className="st-primary-btn"
                onClick={addService}
              >
                <Plus size={17} />
                Add Service
              </button>
            </div>

            <div className="st-table-wrapper">
              <table className="st-table st-service-table">
                <thead>
                  <tr>
                    <th>Service Name</th>
                    <th>Base Charge (₹)</th>
                    <th>Deadline (Hours)</th>
                    <th>Active</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {draft.services.map((service) => (
                    <tr key={service.id}>
                      <td>
                        <input
                          value={service.name}
                          aria-label="Service name"
                          placeholder="Service name"
                          onChange={(e) =>
                            updateService(
                              service.id,
                              "name",
                              e.target.value
                            )
                          }
                        />
                      </td>

                      <td>
                        <input
                          type="number"
                          min="0"
                          aria-label="Base charge"
                          value={service.charge}
                          onChange={(e) =>
                            updateService(
                              service.id,
                              "charge",
                              e.target.value
                            )
                          }
                        />
                      </td>

                      <td>
                        <input
                          type="number"
                          min="1"
                          aria-label="Deadline"
                          value={service.deadline}
                          onChange={(e) =>
                            updateService(
                              service.id,
                              "deadline",
                              e.target.value
                            )
                          }
                        />
                      </td>

                      <td>
                        <input
                          type="checkbox"
                          aria-label={`${service.name} active`}
                          checked={service.active}
                          onChange={(e) =>
                            updateService(
                              service.id,
                              "active",
                              e.target.checked
                            )
                          }
                        />
                      </td>

                      <td>
                        <button
                          className="st-delete-btn"
                          aria-label={`Remove ${service.name}`}
                          onClick={() =>
                            removeService(service.id)
                          }
                        >
                          <Trash2 size={17} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <p className="st-help">
              Base charges are estimates. Final service revenue
              will depend on the finalized service bill.
            </p>
          </Group>
        );

      // JOB ASSIGNMENT RULES

      case "assignment":
        return (
          <>
            <Group title="Automatic Assignment Rules">
              {toggle(
                "autoAssignment",
                "Automatic Job Assignment",
                "Automatically assign eligible online complaints."
              )}

              {toggle(
                "matchDepartment",
                "Skill-Based Assignment",
                "Match complaint category with technician skills."
              )}

              {toggle(
                "matchLocation",
                "Location-Based Assignment",
                "Prefer technicians serving the customer's area."
              )}

              {toggle(
                "checkAvailability",
                "Availability Check",
                "Exclude unavailable technicians."
              )}

              {toggle(
                "balanceWorkload",
                "Workload Balancing",
                "Distribute jobs based on current workload."
              )}

              <div className="st-form-grid st-spaced">
                {field("maxJobs", "Maximum Active Jobs per Technician", {
                  type: "number",
                  min: 1,
                  max: 50
                })}
              </div>

              {toggle(
                "waitingQueue",
                "Waiting Queue",
                "Keep complaints unassigned when no eligible technician is available."
              )}

              {toggle(
                "technicianAcceptance",
                "Technician Acceptance",
                "Require the technician to accept an assigned job."
              )}
            </Group>

            <Group title="Field Service Tracking">
              {toggle(
                "gpsArrival",
                "Automatic Arrival Detection",
                "Detect arrival using authorized location access during an active job."
              )}

              <div className="st-form-grid st-spaced">
                {field("arrivalRadius", "Arrival Radius (Metres)", {
                  type: "number",
                  min: 20,
                  max: 1000
                })}
              </div>

              {toggle(
                "customerOTP",
                "Customer OTP Verification",
                "Require customer confirmation before closing a service job."
              )}
            </Group>
          </>
        );

      // ATTENDANCE SETTINGS

      case "attendance":
        return (
          <>
            <Group title="Working Hours">
              <div className="st-form-grid">
                {field("shiftStart", "Shift Start Time", {
                  type: "time"
                })}
                {field("shiftEnd", "Shift End Time", {
                  type: "time"
                })}
                {field("breakMinutes", "Break Duration (Minutes)", {
                  type: "number",
                  min: 0,
                  max: 180
                })}
                {field("graceMinutes", "Late Arrival Grace Period (Minutes)", {
                  type: "number",
                  min: 0,
                  max: 120
                })}
                {field("weeklyOff", "Weekly Holiday", {
                  options: [
                    "Sunday",
                    "Monday",
                    "Tuesday",
                    "Wednesday",
                    "Thursday",
                    "Friday",
                    "Saturday"
                  ]
                })}
              </div>
            </Group>

            <Group title="Attendance Rules">
              {toggle(
                "overtime",
                "Overtime Tracking",
                "Calculate additional approved working hours."
              )}

              {toggle(
                "leaveApproval",
                "Leave Approval Required",
                "Require authorized approval for leave requests."
              )}

              {toggle(
                "gpsAttendance",
                "Location-Based Attendance",
                "Verify check-in location with employee permission."
              )}
            </Group>
          </>
        );

      // EXPENSE MANAGEMENT

      case "expenses":
        return (
          <>
            <Group title="Service Expense Categories">
              {toggle(
                "allowEquipment",
                "Equipment & Material Expenses",
                "Allow job-related equipment and spare parts expenses."
              )}

              {toggle(
                "allowTravel",
                "Travel Expenses",
                "Allow approved customer site travel expenses."
              )}

              {toggle(
                "allowOtherExpenses",
                "Other Service Expenses",
                "Allow additional expenses with a valid business purpose."
              )}
            </Group>

            <Group title="Expense Limits">
              <div className="st-form-grid">
                {field("equipmentLimit", "Equipment Limit per Job (₹)", {
                  type: "number",
                  min: 0
                })}
                {field("travelLimit", "Travel Limit per Job (₹)", {
                  type: "number",
                  min: 0
                })}
              </div>
            </Group>

            <Group title="Approval & Verification">
              {toggle(
                "expenseApproval",
                "Expense Approval Required",
                "Require approval before expenses enter financial reports."
              )}

              {toggle(
                "billRequired",
                "Bill Attachment Required",
                "Require supporting bills or receipts for expense claims."
              )}
            </Group>
          </>
        );

      // REPORT SETTINGS

      case "reports":
        return (
          <>
            <Group
              title="Business Performance Targets"
              description="Configure measurable business objectives."
            >
              <div className="st-form-grid">
                {field("revenueTarget", "Monthly Revenue Target (₹)", {
                  type: "number",
                  min: 0
                })}
                {field("completionTarget", "Job Completion Target (%)", {
                  type: "number",
                  min: 1,
                  max: 100
                })}
                {field("attendanceTarget", "Attendance Target (%)", {
                  type: "number",
                  min: 1,
                  max: 100
                })}
                {field("expenseRatio", "Service Expense Warning (%)", {
                  type: "number",
                  min: 1,
                  max: 100,
                  help: "Warn when service expenses exceed this percentage of revenue."
                })}
              </div>
            </Group>

            <Group title="Customer & Complaint Analysis">
              <div className="st-form-grid">
                {field("repeatComplaintDays", "Repeat Complaint Period (Days)", {
                  type: "number",
                  min: 1,
                  max: 365,
                  help: "Identify similar complaints from the same customer."
                })}
                {field("customerInactiveDays", "Customer Inactivity Period (Days)", {
                  type: "number",
                  min: 1,
                  help: "Identify customers who may require follow-up."
                })}
                {field("areaDemandThreshold", "Area Demand Threshold (Customers)", {
                  type: "number",
                  min: 1,
                  help: "Minimum distinct customers for a potential business opportunity."
                })}
              </div>

              {toggle(
                "enableOpportunities",
                "Business Opportunity Suggestions",
                "Enable rule-based business improvement recommendations."
              )}
            </Group>
          </>
        );

      // NOTIFICATIONS

      case "notifications":
        return (
          <>
            <Group title="Job Notifications">
              {toggle("newComplaint", "New Complaint", "Notify when a new complaint is registered.")}
              {toggle("jobAssigned", "Job Assignment", "Notify when a job is assigned.")}
              {toggle("overdueJob", "Overdue Jobs", "Notify when jobs exceed their deadline.")}
              {toggle("jobCompleted", "Job Completion", "Notify when service is completed.")}
              {toggle("repeatComplaint", "Repeat Complaints", "Notify about potential recurring service issues.")}
            </Group>

            <Group title="Employee & Management Notifications">
              {toggle("employeeAbsent", "Employee Absence", "Notify about recorded employee absences.")}
              {toggle("leaveRequest", "Leave Requests", "Notify when employees request leave.")}
              {toggle("expenseRequest", "Expense Requests", "Notify when expenses require approval.")}
              {toggle("monthlyReport", "Monthly Business Report", "Notify when monthly reports are ready.")}
            </Group>

            <Group title="Notification Channels">
              {toggle("emailNotifications", "Email Notifications", "Enable email delivery after provider integration.")}
              {toggle("smsNotifications", "SMS Notifications", "Enable SMS delivery after provider integration.")}
            </Group>
          </>
        );

      // ACTIVITY LOGS

      case "activity":
        return (
          <Group
            title="Settings Activity History"
            description="Changes saved during the current page session."
          >
            <div className="st-table-wrapper">
              <table className="st-table">
                <thead>
                  <tr>
                    <th>Administrator</th>
                    <th>Section</th>
                    <th>Activity</th>
                    <th>Date & Time</th>
                  </tr>
                </thead>

                <tbody>
                  {activityLogs.length ? (
                    activityLogs.map((log) => (
                      <tr key={log.id}>
                        <td>{log.user}</td>
                        <td>{log.section}</td>
                        <td>{log.action}</td>
                        <td>{log.date}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={4} className="st-empty">
                        <History size={32} />
                        <p>No settings activity recorded.</p>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="st-info">
              <ShieldCheck size={19} />

              <p>
                Permanent audit history with authenticated user
                identity will be maintained on the backend.
              </p>
            </div>
          </Group>
        );

      default:
        return null;
    }
  }

  // MAIN PAGE OUTPUT

  return (
    <div className="admin-layout">
      <AdminSidebar />

      <main className="admin-content settings-page">

        <header className="st-header">
          <div>
            <span className="st-breadcrumb">
              Administration / Settings
            </span>

            <h1>Settings</h1>

            <p>
              Manage your organization, business rules
              and operational preferences.
            </p>
          </div>

          <span className="st-admin-label">
            <ShieldCheck size={17} />
            Administration
          </span>
        </header>

        <div className="st-demo-notice">
          <Info size={19} />

          <p>
            Frontend configuration preview. Settings are saved
            for this page session. Business rules will take effect
            after backend integration.
          </p>
        </div>

        <div className="st-layout">

          {/* INTERNAL SETTINGS NAVIGATION */}

          <aside className="st-navigation">
            <div className="st-navigation-heading">
              CONFIGURATION
            </div>

            {SECTIONS.map((section) => (
              <button
                key={section.id}
                className={`st-nav-item ${
                  active === section.id ? "active" : ""
                }`}
                onClick={() => selectSection(section.id)}
              >
                <section.icon size={19} />

                <span>{section.title}</span>

                {JSON.stringify(draft[section.id]) !==
                  JSON.stringify(savedSettings[section.id]) && (
                  <span className="st-unsaved-dot" />
                )}

                <ChevronRight
                  size={15}
                  className="st-nav-arrow"
                />
              </button>
            ))}
          </aside>

          {/* SELECTED SETTINGS */}

          <section className="st-content">

            <div className="st-content-header">
              <div className="st-section-icon">
                {currentSection && (
                  <currentSection.icon size={24} />
                )}
              </div>

              <div>
                <h2>{currentSection?.title}</h2>
                <p>Manage your business configuration.</p>
              </div>
            </div>

            <div className="st-content-body">

              {renderContent()}

              {error && (
                <div className="st-error" role="alert">
                  {error}
                </div>
              )}

              {message && (
                <div className="st-success" role="status">
                  <CheckCircle size={19} />
                  {message}
                </div>
              )}

            </div>

            {active !== "activity" && (
              <footer className="st-content-footer">

                <button
                  className="st-reset-btn"
                  onClick={restoreDefaults}
                >
                  <RotateCcw size={16} />
                  Restore Defaults
                </button>

                <div className="st-footer-actions">

                  <button
                    className="st-secondary-btn"
                    disabled={!changed}
                    onClick={discardChanges}
                  >
                    Discard
                  </button>

                  <button
                    className="st-primary-btn"
                    disabled={!changed}
                    onClick={saveSettings}
                  >
                    <Save size={17} />
                    Save Changes
                  </button>

                </div>
              </footer>
            )}

          </section>
        </div>

        <div className="st-page-footer">
          <ShieldCheck size={16} />
          WorkSync Administration · Internal Configuration
        </div>

      </main>
    </div>
  );
}

export default Settings;