
import { useState } from "react";
import AdminSidebar from "../components/AdminSidebar";
import EmployeeForm from "../components/EmployeeForm";
import EmployeeProfile from "../components/EmployeeProfile";

import {
  Plus,
  Eye,
  Pencil,
  Trash2,
  Users,
  UserCheck,
  UserX,
  CalendarDays
} from "lucide-react";

function Employees() {

  const [showForm, setShowForm] = useState(false);

  const [employees, setEmployees] = useState([]);

  const [selectedEmployee, setSelectedEmployee] = useState(null);

  const [editingEmployee, setEditingEmployee] = useState(null);

  const [nextEmployeeNumber, setNextEmployeeNumber] = useState(1);
  const totalEmployees = employees.length;
  const [search, setSearch] = useState("");

const [departmentFilter, setDepartmentFilter] = useState("All");

const [statusFilter, setStatusFilter] = useState("All");

const activeEmployees = employees.filter(
  emp => emp.status === "Active"
).length;

const inactiveEmployees = employees.filter(
  emp => emp.status === "Inactive"
).length;

const onLeaveEmployees = employees.filter(
  emp => emp.status === "On Leave"
).length;
const departments = [
  ...new Set(employees.map(emp => emp.department))
];

const filteredEmployees = employees.filter(emp => {

  const searchText = search.toLowerCase().trim();

  const matchesSearch =
    emp.name.toLowerCase().includes(searchText) ||
    emp.employeeId.toLowerCase().includes(searchText) ||
    emp.email.toLowerCase().includes(searchText);

  const matchesDepartment =
    departmentFilter === "All" ||
    emp.department === departmentFilter;

  const matchesStatus =
    statusFilter === "All" ||
    emp.status === statusFilter;

  return matchesSearch &&
         matchesDepartment &&
         matchesStatus;

});

// Add Employee

  const handleAdd = () => {

    setEditingEmployee(null);
    setSelectedEmployee(null);
    setShowForm(true);

  };


  // Close Form

  const closeForm = () => {

    setShowForm(false);
    setEditingEmployee(null);

  };


  // Save or Update Employee

  const handleSave = (employeeData) => {

    if (editingEmployee) {

      // Update Existing Employee

      setEmployees(prev =>
        prev.map(emp =>
          emp.id === editingEmployee.id
            ? {
                ...emp,
                ...employeeData,
                id: emp.id,
                employeeId: emp.employeeId
              }
            : emp
        )
      );

    } else {

      // Create New Employee

      const newEmployee = {

        ...employeeData,

        id: crypto.randomUUID(),

        employeeId:
          `EMP-${String(nextEmployeeNumber).padStart(3, "0")}`

      };

      setEmployees(prev => [...prev, newEmployee]);

      setNextEmployeeNumber(prev => prev + 1);

    }

    closeForm();

  };


  // View Employee

  const handleView = (employee) => {

    closeForm();

    setSelectedEmployee(employee);

  };


  // Close Employee Profile

  const closeProfile = () => {

    setSelectedEmployee(null);

  };


  // Edit Employee

  const handleEdit = (employee) => {

    setSelectedEmployee(null);

    setEditingEmployee(employee);

    setShowForm(true);

  };


  // Delete Employee

  const handleDelete = (employee) => {

    const confirmed = window.confirm(
      `Are you sure you want to delete ${employee.name}?`
    );

    if (!confirmed) return;

    setEmployees(prev =>
      prev.filter(emp => emp.id !== employee.id)
    );

    if (editingEmployee?.id === employee.id) {
      closeForm();
    }

    if (selectedEmployee?.id === employee.id) {
      setSelectedEmployee(null);
    }

    alert("Employee Deleted Successfully!");

  };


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
              >

                <Plus size={20} />

                {showForm ? "Close Form" : "Add Employee"}

              </button>

            </div>


            {/* Employee Statistics */}

<div className="employee-stats">

  <div className="employee-stat-card">

    <div className="employee-stat-info">
      <p>Total Employees</p>
      <h2>{totalEmployees}</h2>
    </div>

    <div className="stat-icon blue">
      <Users size={24} />
    </div>

  </div>


  <div className="employee-stat-card">

    <div className="employee-stat-info">
      <p>Active Employees</p>
      <h2>{activeEmployees}</h2>
    </div>

    <div className="stat-icon green">
      <UserCheck size={24} />
    </div>

  </div>


  <div className="employee-stat-card">

    <div className="employee-stat-info">
      <p>Inactive Employees</p>
      <h2>{inactiveEmployees}</h2>
    </div>

    <div className="stat-icon red">
      <UserX size={24} />
    </div>

  </div>


  <div className="employee-stat-card">

    <div className="employee-stat-info">
      <p>On Leave</p>
      <h2>{onLeaveEmployees}</h2>
    </div>

    <div className="stat-icon orange">
      <CalendarDays size={24} />
    </div>

  </div>

</div>

            {/* Add and Edit Employee Form */}

            {showForm && (

              <EmployeeForm
                key={editingEmployee?.id || "new"}
                editEmployee={editingEmployee}
                onClose={closeForm}
                onSave={handleSave}
              />

            )}


            {/* Employee Table */}

            <div className="employee-list">

              <h3>All Employees ({employees.length})</h3>

<div className="employee-filters">

  <input
    type="search"
    placeholder="Search name, ID or email..."
    value={search}
    onChange={e => setSearch(e.target.value)}
  />

  <select
    value={departmentFilter}
    onChange={e => setDepartmentFilter(e.target.value)}
  >
    <option value="All">All Departments</option>

    {departments.map(dept => (
      <option key={dept} value={dept}>
        {dept}
      </option>
    ))}

  </select>

  <select
    value={statusFilter}
    onChange={e => setStatusFilter(e.target.value)}
  >
    <option value="All">All Status</option>
    <option value="Active">Active</option>
    <option value="Inactive">Inactive</option>
    <option value="On Leave">On Leave</option>
  </select>

  <button
    type="button"
    className="reset-filter-btn"
    onClick={() => {
      setSearch("");
      setDepartmentFilter("All");
      setStatusFilter("All");
    }}
  >
    Reset
  </button>

</div>

<p className="employee-result-count">
  Showing {filteredEmployees.length} of {employees.length} employees
</p>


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

                    {employees.length === 0 ? (

                      <tr>

                        <td colSpan="11">

                          No employees available

                        </td>

                      </tr>

                    ) : (

                      employees.map(emp => (

                        <tr key={emp.id}>

                          {/* Employee ID */}

                          <td>{emp.employeeId}</td>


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

                                {emp.name?.charAt(0).toUpperCase() || "E"}

                              </div>

                            )}

                          </td>


                          {/* Employee Details */}

                          <td>{emp.name}</td>

                          <td>{emp.email}</td>

                          <td>{emp.phone}</td>

                          <td>{emp.department}</td>

                          <td>{emp.designation}</td>

                          <td>{emp.joiningDate}</td>

                          <td>₹{emp.salary}</td>


                          {/* Employee Status */}

                          <td>

                            <span
                              className={
                                emp.status === "Active"
                                  ? "employee-active"
                                  : "employee-inactive"
                              }
                            >

                              {emp.status}

                            </span>

                          </td>


                          {/* Employee Actions */}

                          <td>

                            <div className="employee-actions">

                              {/* View Button */}

                              <button
                                type="button"
                                className="employee-view-btn"
                                onClick={() => handleView(emp)}
                                title="View Employee"
                                aria-label={`View ${emp.name}`}
                              >

                                <Eye size={18} />

                              </button>


                              {/* Edit Button */}

                              <button
                                type="button"
                                className="employee-edit-btn"
                                onClick={() => handleEdit(emp)}
                                title="Edit Employee"
                                aria-label={`Edit ${emp.name}`}
                              >

                                <Pencil size={18} />

                              </button>


                              {/* Delete Button */}

                              <button
                                type="button"
                                className="employee-delete-btn"
                                onClick={() => handleDelete(emp)}
                                title="Delete Employee"
                                aria-label={`Delete ${emp.name}`}
                              >

                                <Trash2 size={18} />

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
