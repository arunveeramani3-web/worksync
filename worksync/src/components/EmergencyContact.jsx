
import { PhoneCall, ShieldCheck } from "lucide-react";

function EmergencyContact({ employee, handleChange }) {

  return (

    <div className="emergency-contact">

      <div className="emergency-heading">

        <PhoneCall size={25} />

        <h3>Emergency Contact Details</h3>

      </div>

      <p>
        Provide contact information in case of an emergency.
      </p>

      <div className="employee-form-grid">

        {/* Contact Person Name */}

        <div className="employee-field">

          <label>Contact Person Name</label>

          <input
            type="text"
            name="emergencyName"
            value={employee.emergencyName}
            onChange={handleChange}
            placeholder="Enter full name"
            required
          />

        </div>

        {/* Relationship */}

        <div className="employee-field">

          <label>Relationship</label>

          <select
            name="relationship"
            value={employee.relationship}
            onChange={handleChange}
            required
          >

            <option value="">Select Relationship</option>
            <option>Father</option>
            <option>Mother</option>
            <option>Brother</option>
            <option>Sister</option>
            <option>Spouse</option>
            <option>Guardian</option>
            <option>Friend</option>
            <option>Other</option>

          </select>

        </div>

        {/* Primary Phone Number */}

        <div className="employee-field">

          <label>Primary Phone Number</label>

          <input
            type="tel"
            name="emergencyPhone"
            value={employee.emergencyPhone}
            onChange={handleChange}
            placeholder="Enter phone number"
            pattern="[0-9]{10}"
            maxLength={10}
            required
          />

        </div>

        {/* Alternate Phone Number */}

        <div className="employee-field">

          <label>Alternate Phone Number</label>

          <input
            type="tel"
            name="alternatePhone"
            value={employee.alternatePhone}
            onChange={handleChange}
            placeholder="Enter alternate number"
            pattern="[0-9]{10}"
            maxLength={10}
          />

        </div>

        {/* Contact Address */}

        <div className="employee-field">

          <label>Contact Address</label>

          <textarea
            name="emergencyAddress"
            value={employee.emergencyAddress}
            onChange={handleChange}
            placeholder="Enter contact address"
            rows={3}
          />

        </div>

        {/* City */}

        <div className="employee-field">

          <label>City</label>

          <input
            type="text"
            name="emergencyCity"
            value={employee.emergencyCity}
            onChange={handleChange}
            placeholder="Enter city"
          />

        </div>

      </div>

      <div className="bank-security-note">

        <ShieldCheck size={22} />

        <span>
          Emergency contact information is intended
          for authorized emergency use only.
        </span>

      </div>

    </div>

  );
}

export default EmergencyContact;
