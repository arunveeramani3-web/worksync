import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";

import AdminSidebar from "../components/AdminSidebar";
import EmployeeForm from "../components/EmployeeForm";
import EmployeeProfile from "../components/EmployeeProfile";

import {
  API_BASE_URL,
  getAdminAuthorization,
  clearAdminAuth,
} from "../services/adminAuth";

import {
  getCsrfToken,
  createEmployee,
  saveBankDetails,
  getRegistrationDocuments,
  uploadEmployeeDocument,
  saveEmergencyContact,
  validateMandatoryDocuments,
} from "../services/employeeService";

import {
  Plus,
  Eye,
  Users,
  UserCheck,
  UserX,
  CalendarDays,
} from "lucide-react";

function Employees() {
  const navigate = useNavigate();

  const [employees, setEmployees] = useState([]);
  const [totalEmployees, setTotalEmployees] = useState(0);

  const [showForm, setShowForm] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState(null);

  const [search, setSearch] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [saveProgress, setSaveProgress] = useState("");
  const [registrationIssue, setRegistrationIssue] = useState("");
  const [reload, setReload] = useState(0);

  const savingRef = useRef(false);
  const blockedRef = useRef(false);

  // =====================================
  // FETCH EMPLOYEES FROM BACKEND
  // =====================================

  useEffect(() => {
    const controller = new AbortController();

    async function fetchEmployees() {
      const authorization = getAdminAuthorization();

      if (!authorization) {
        navigate("/", { replace: true });
        return;
      }

      setLoading(true);
      setError("");

      try {
        const headers = {
          Authorization: authorization,
          Accept: "application/json",
        };

        const [employeeResponse, countResponse] =
          await Promise.all([
            fetch(`${API_BASE_URL}/employees/all`, {
              method: "GET",
              headers,
              credentials: "omit",
              cache: "no-store",
              signal: controller.signal,
            }),

            fetch(`${API_BASE_URL}/employees/count`, {
              method: "GET",
              headers,
              credentials: "omit",
              cache: "no-store",
              signal: controller.signal,
            }),
          ]);

        if (controller.signal.aborted) return;

        // Authentication Check

        if (
          employeeResponse.status === 401 ||
          countResponse.status === 401
        ) {
          clearAdminAuth();
          navigate("/", { replace: true });
          return;
        }

        // Permission Check

        if (
          employeeResponse.status === 403 ||
          countResponse.status === 403
        ) {
          throw new Error("Access denied.");
        }

        if (!employeeResponse.ok || !countResponse.ok) {
          throw new Error("Unable to retrieve employee details.");
        }

        const employeeData = await employeeResponse.json();
        const employeeCount = await countResponse.json();

        if (!Array.isArray(employeeData)) {
          throw new Error("Invalid employee data received.");
        }

        if (
          !Number.isInteger(employeeCount) ||
          employeeCount < 0
        ) {
          throw new Error("Invalid employee count received.");
        }

        if (!controller.signal.aborted) {
          setEmployees(employeeData);
          setTotalEmployees(employeeCount);
        }

      } catch (exception) {

        if (!controller.signal.aborted) {
          setEmployees([]);
          setTotalEmployees(0);

          setError(
            exception.message ||
            "Unable to connect to backend."
          );
        }

      } finally {

        if (!controller.signal.aborted) {
          setLoading(false);
        }

      }
    }

    fetchEmployees();

    return () => controller.abort();

  }, [navigate, reload]);

  // =====================================
  // EMPLOYEE STATISTICS
  // =====================================

  const activeEmployees = employees.filter(
    emp => emp.status === "Active"
  ).length;

  const inactiveEmployees = employees.filter(
    emp => emp.status === "Inactive"
  ).length;

  const onLeaveEmployees = employees.filter(
    emp => emp.status === "On Leave"
  ).length;

  // =====================================
  // SEARCH AND FILTER
  // =====================================

  const departments = [
    ...new Set(
      employees
        .map(emp => emp.department)
        .filter(Boolean)
    ),
  ];

  const filteredEmployees = employees.filter(emp => {
    const searchText = search.toLowerCase().trim();

    const matchesSearch =
      (emp.name || "").toLowerCase().includes(searchText) ||
      (emp.employeeId || "").toLowerCase().includes(searchText) ||
      (emp.email || "").toLowerCase().includes(searchText);

    const matchesDepartment =
      departmentFilter === "All" ||
      emp.department === departmentFilter;

    const matchesStatus =
      statusFilter === "All" ||
      emp.status === statusFilter;

    return (
      matchesSearch &&
      matchesDepartment &&
      matchesStatus
    );
  });

  // =====================================
  // ADD EMPLOYEE
  // =====================================

  const handleAdd = () => {

    if (blockedRef.current || savingRef.current) return;

    setSelectedEmployee(null);
    setSuccess("");
    setShowForm(true);
  };

  // Close Form

  const closeForm = () => {

    if (savingRef.current) return;

    setShowForm(false);
  };

  // =====================================
  // VALIDATE BEFORE SAVING
  // =====================================

  const validateEmployee = (employee) => {

    const requiredFields = {
      name: "Employee name",
      email: "Email",
      phone: "Phone number",
      dob: "Date of birth",
      gender: "Gender",
      address: "Address",
      department: "Department",
      designation: "Designation",
      joiningDate: "Joining date",
      salary: "Salary",
      employmentType: "Employment type",
      workLocation: "Work location",
      workShift: "Work shift",
      accountHolder: "Account holder",
      bankName: "Bank name",
      accountNumber: "Account number",
      confirmAccountNumber: "Confirm account number",
      ifscCode: "IFSC code",
      branchName: "Branch name",
      accountType: "Account type",
      emergencyName: "Emergency contact name",
      relationship: "Emergency relationship",
      emergencyPhone: "Emergency phone",
      emergencyAddress: "Emergency address",
    };

    for (const [field, label] of Object.entries(requiredFields)) {

      if (!String(employee[field] ?? "").trim()) {
        throw new Error(`${label} is required.`);
      }

    }

    if (
      !Number.isFinite(Number(employee.salary)) ||
      Number(employee.salary) < 0
    ) {
      throw new Error("Enter a valid salary.");
    }

    if (
      employee.accountNumber !==
      employee.confirmAccountNumber
    ) {
      throw new Error("Account numbers do not match.");
    }

    if (!/^[0-9]{9,18}$/.test(employee.accountNumber)) {
      throw new Error("Invalid bank account number.");
    }

    if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(employee.ifscCode)) {
      throw new Error("Invalid IFSC code.");
    }

    if (!/^[0-9]{10}$/.test(employee.emergencyPhone)) {
      throw new Error("Invalid emergency phone number.");
    }

    if (employee.phone === employee.emergencyPhone) {
      throw new Error(
        "Employee and emergency phone numbers must be different."
      );
    }
  };

  // =====================================
  // SAVE COMPLETE EMPLOYEE REGISTRATION
  // =====================================

  const handleSave = async (employeeData) => {

    if (savingRef.current) {
      throw new Error("Registration is already in progress.");
    }

    if (blockedRef.current) {
      throw new Error(
        "Previous registration may be partially saved. Verify database records before retrying."
      );
    }

    // Validate all details before creating employee

    validateEmployee(employeeData);

    const documents =
      getRegistrationDocuments(employeeData);

    savingRef.current = true;
    setSaving(true);
    setSuccess("");

    let savedEmployee = null;
    let writeStarted = false;
    let currentStage = "Security token";

    try {

      // Step 1 - Security Token

      setSaveProgress("Preparing secure registration...");

      const csrfToken = await getCsrfToken();

      // Step 2 - Create Employee

      currentStage = "Personal and employment details";

      setSaveProgress("Saving employee details...");

      writeStarted = true;

      savedEmployee = await createEmployee(
        employeeData,
        csrfToken
      );

      const employeeId = savedEmployee.id;

      if (!Number.isInteger(employeeId) || employeeId <= 0) {
        throw new Error("Invalid employee ID received.");
      }

      // Step 3 - Save Bank Details

      currentStage = "Bank details";

      setSaveProgress("Saving bank details...");

      await saveBankDetails(
        employeeId,
        employeeData,
        csrfToken
      );

      // Step 4 - Upload Documents

      for (const document of documents) {

        currentStage = `Document: ${document.type}`;

        setSaveProgress(
          `Uploading ${document.type.replaceAll("_", " ")}...`
        );

        await uploadEmployeeDocument(
          employeeId,
          document.type,
          document.file,
          csrfToken
        );
      }

      // Step 5 - Emergency Contact

      currentStage = "Emergency contact";

      setSaveProgress("Saving emergency contact...");

      await saveEmergencyContact(
        employeeId,
        employeeData,
        csrfToken
      );

      // Step 6 - Mandatory Document Validation

      currentStage = "Mandatory document validation";

      setSaveProgress("Validating mandatory documents...");

      const validation =
        await validateMandatoryDocuments(employeeId);

      if (validation.valid !== true) {
        throw new Error("Mandatory documents are missing.");
      }

      // Registration Successful

      setShowForm(false);

      setSuccess(
        `${savedEmployee.employeeId} registered successfully!`
      );

      setReload(prev => prev + 1);

    } catch (exception) {

      const reason =
        exception.message || "Registration failed.";

      // Prevent duplicate employee registration
      // when a previous request may have saved data.

      if (writeStarted) {

        blockedRef.current = true;

        const reference =
          savedEmployee?.employeeId ||
          savedEmployee?.id ||
          "Not confirmed";

        const message =
          `Registration interrupted at ${currentStage}. ` +
          `Employee reference: ${reference}. ` +
          `${reason} Check MySQL and uploaded documents ` +
          `before attempting another registration.`;

        setRegistrationIssue(message);
        setReload(prev => prev + 1);

        throw new Error(message);
      }

      // No employee creation attempted yet

      throw new Error(reason);

    } finally {

      savingRef.current = false;
      setSaving(false);
      setSaveProgress("");

    }
  };

  // =====================================
  // VIEW EMPLOYEE
  // =====================================

  const handleView = (employee) => {

    if (savingRef.current) return;

    setShowForm(false);
    setSelectedEmployee(employee);
  };

  const closeProfile = () => {
    setSelectedEmployee(null);
  };

  // =====================================
  // RESET FILTERS
  // =====================================

  const resetFilters = () => {
    setSearch("");
    setDepartmentFilter("All");
    setStatusFilter("All");
  };

  const displayCount = count =>
    loading || error ? "—" : count;

  return (

    <div className="admin-layout">

      <AdminSidebar />

      <main className="admin-content">

        {selectedEmployee ? (

          <EmployeeProfile
            employee={selectedEmployee}
            onClose={closeProfile}
          />

        ) : (

          <>

            {/* Employee Header */}

            <div className="employee-header">

              <div>
                <h1>Employee Management</h1>
                <p>Manage your company employees.</p>
              </div>

              <button
                type="button"
                className="add-employee-btn"
                onClick={showForm ? closeForm : handleAdd}
                disabled={
                  saving ||
                  (!showForm && Boolean(registrationIssue))
                }
              >
                <Plus size={20} />

                {showForm
                  ? "Close Form"
                  : "Add Employee"}
              </button>

            </div>

            {/* Success Message */}

            {success && (

              <div
                role="status"
                style={{
                  color: "#15803d",
                  padding: "12px",
                  marginBottom: "12px"
                }}
              >
                {success}
              </div>

            )}

            {/* Partial Registration Warning */}

            {registrationIssue && (

              <div
                role="alert"
                style={{
                  color: "#dc2626",
                  padding: "12px",
                  marginBottom: "12px"
                }}
              >
                {registrationIssue}
              </div>

            )}

            {/* Employee Statistics */}

            <div className="employee-stats">

              <div className="employee-stat-card">

                <div className="employee-stat-info">
                  <p>Total Employees</p>
                  <h2>{displayCount(totalEmployees)}</h2>
                </div>

                <div className="stat-icon blue">
                  <Users size={24} />
                </div>

              </div>

              <div className="employee-stat-card">

                <div className="employee-stat-info">
                  <p>Active Employees</p>
                  <h2>{displayCount(activeEmployees)}</h2>
                </div>

                <div className="stat-icon green">
                  <UserCheck size={24} />
                </div>

              </div>

              <div className="employee-stat-card">

                <div className="employee-stat-info">
                  <p>Inactive Employees</p>
                  <h2>{displayCount(inactiveEmployees)}</h2>
                </div>

                <div className="stat-icon red">
                  <UserX size={24} />
                </div>

              </div>

              <div className="employee-stat-card">

                <div className="employee-stat-info">
                  <p>On Leave</p>
                  <h2>{displayCount(onLeaveEmployees)}</h2>
                </div>

                <div className="stat-icon orange">
                  <CalendarDays size={24} />
                </div>

              </div>

            </div>

            {/* Employee Registration Form */}

            {showForm && (

              <>

                <p style={{ padding: "10px" }}>
                  Note: Photo, alternate phone and emergency
                  city storage are not connected yet.
                </p>

                {saving && (

                  <div
                    role="status"
                    style={{
                      color: "#2563eb",
                      padding: "12px"
                    }}
                  >
                    {saveProgress}
                  </div>

                )}

                <EmployeeForm
                  onClose={closeForm}
                  onSave={handleSave}
                  editEmployee={null}
                />

              </>

            )}

            {/* Employee List */}

            <div className="employee-list">

              <h3>
                All Employees ({displayCount(totalEmployees)})
              </h3>

              {/* Employee Filters */}

              <div className="employee-filters">

                <input
                  type="search"
                  placeholder="Search name, ID or email..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                />

                <select
                  value={departmentFilter}
                  onChange={e =>
                    setDepartmentFilter(e.target.value)
                  }
                >

                  <option value="All">
                    All Departments
                  </option>

                  {departments.map(dept => (

                    <option key={dept} value={dept}>
                      {dept}
                    </option>

                  ))}

                </select>

                <select
                  value={statusFilter}
                  onChange={e =>
                    setStatusFilter(e.target.value)
                  }
                >

                  <option value="All">All Status</option>
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                  <option value="On Leave">On Leave</option>

                </select>

                <button
                  type="button"
                  className="reset-filter-btn"
                  onClick={resetFilters}
                >
                  Reset
                </button>

                <button
                  type="button"
                  className="reset-filter-btn"
                  disabled={loading || saving}
                  onClick={() =>
                    setReload(prev => prev + 1)
                  }
                >
                  Refresh
                </button>

              </div>

              {!loading && !error && (

                <p className="employee-result-count">

                  Showing {filteredEmployees.length} of{" "}
                  {employees.length} employees

                </p>

              )}

              {/* Employee Table */}

              <div className="employee-table-wrapper">

                <table className="employee-table">

                  <thead>

                    <tr>
                      <th>Employee ID</th>
                      <th>Photo</th>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Phone</th>
                      <th>Department</th>
                      <th>Designation</th>
                      <th>Joining Date</th>
                      <th>Salary</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>

                  </thead>

                  <tbody>

                    {loading ? (

                      <tr>
                        <td colSpan="11">
                          Loading employee details...
                        </td>
                      </tr>

                    ) : error ? (

                      <tr>
                        <td colSpan="11">
                          <div role="alert">{error}</div>
                        </td>
                      </tr>

                    ) : filteredEmployees.length === 0 ? (

                      <tr>
                        <td colSpan="11">

                          {employees.length === 0
                            ? "No employees available"
                            : "No matching employees found"}

                        </td>
                      </tr>

                    ) : (

                      filteredEmployees.map(emp => (

                        <tr key={emp.id}>

                          <td>{emp.employeeId || "—"}</td>

                          {/* Employee Photo */}

                          <td>

                            {emp.photoPreview ? (

                              <img
                                src={emp.photoPreview}
                                alt="Employee"
                                className="employee-photo"
                              />

                            ) : (

                              <div className="employee-avatar">

                                {emp.name
                                  ?.charAt(0)
                                  .toUpperCase() || "E"}

                              </div>

                            )}

                          </td>

                          {/* Employee Details */}

                          <td>{emp.name || "—"}</td>
                          <td>{emp.email || "—"}</td>
                          <td>{emp.phone || "—"}</td>
                          <td>{emp.department || "—"}</td>
                          <td>{emp.designation || "—"}</td>
                          <td>{emp.joiningDate || "—"}</td>

                          <td>

                            {emp.salary != null
                              ? `₹${Number(emp.salary)
                                  .toLocaleString("en-IN")}`
                              : "—"}

                          </td>

                          {/* Employee Status */}

                          <td>

                            <span
                              className={
                                emp.status === "Active"
                                  ? "employee-active"
                                  : "employee-inactive"
                              }
                            >
                              {emp.status || "—"}
                            </span>

                          </td>

                          {/* Employee Actions */}

                          <td>

                            <div className="employee-actions">

                              <button
                                type="button"
                                className="employee-view-btn"
                                onClick={() => handleView(emp)}
                                disabled={saving}
                                title="View Employee"
                                aria-label={`View ${emp.name}`}
                              >
                                <Eye size={18} />
                              </button>

                            </div>

                          </td>

                        </tr>

                      ))

                    )}

                  </tbody>

                </table>

              </div>

            </div>

          </>

        )}

      </main>

    </div>

  );
}

export default Employees;