
function EmploymentDetails({ employee, handleChange }) {

  return (

    <div className="employment-details">

      <h3>Employment Details</h3>

      <div className="employee-form-grid">

        {/* Department */}

        <div className="employee-field">

          <label>Department</label>

          <select
            name="department"
            value={employee.department}
            onChange={handleChange}
            required
          >
            <option value="">Select Department</option>
            <option>Networking</option>
            <option>IT Support</option>
            <option>Hardware</option>
            <option>Administration</option>
            <option>Human Resources</option>
            <option>Finance</option>
            <option>Operations</option>
          </select>

        </div>

        {/* Designation */}

        <div className="employee-field">

          <label>Designation</label>

          <select
            name="designation"
            value={employee.designation}
            onChange={handleChange}
            required
          >
            <option value="">Select Designation</option>
            <option>Technician</option>
            <option>Dispatcher</option>
            <option>Manager</option>
            <option>Team Leader</option>
            <option>Network Engineer</option>
            <option>HR Executive</option>
          </select>

        </div>

        {/* Joining Date */}

        <div className="employee-field">

          <label>Joining Date</label>

          <input
            type="date"
            name="joiningDate"
            value={employee.joiningDate}
            onChange={handleChange}
            required
          />

        </div>

        {/* Employment Type */}

        <div className="employee-field">

          <label>Employment Type</label>

          <select
            name="employmentType"
            value={employee.employmentType}
            onChange={handleChange}
            required
          >
            <option value="">Select Employment Type</option>
            <option>Full Time</option>
            <option>Part Time</option>
            <option>Contract</option>
            <option>Internship</option>
          </select>

        </div>

        {/* Monthly Salary */}

        <div className="employee-field">

          <label>Monthly Salary (₹)</label>

          <input
            type="number"
            name="salary"
            value={employee.salary}
            onChange={handleChange}
            placeholder="Enter monthly salary"
            min="0"
            step="0.01"
            required
          />

        </div>

        {/* Work Location */}

        <div className="employee-field">

          <label>Work Location</label>

          <input
            type="text"
            name="workLocation"
            value={employee.workLocation}
            onChange={handleChange}
            placeholder="Enter work location"
            required
          />

        </div>

        {/* Work Shift */}

        <div className="employee-field">

          <label>Work Shift</label>

          <select
            name="workShift"
            value={employee.workShift}
            onChange={handleChange}
            required
          >
            <option value="">Select Shift</option>
            <option>General Shift</option>
            <option>Morning Shift</option>
            <option>Evening Shift</option>
            <option>Night Shift</option>
            <option>Rotational Shift</option>
          </select>

        </div>

        {/* Employee Status */}

        <div className="employee-field">

          <label>Employee Status</label>

          <select
            name="status"
            value={employee.status}
            onChange={handleChange}
          >
            <option>Active</option>
            <option>Inactive</option>
            <option>On Leave</option>
          </select>

        </div>

      </div>

    </div>

  );
}

export default EmploymentDetails;
