
import { useState } from "react";
import {
  Headset,
  X,
  UserRound,
  MapPin,
  ClipboardList,
  CalendarDays,
  UserCheck,
  PhoneCall
} from "lucide-react";

function ComplaintForm({ onClose, onSave }) {

  const [complaint, setComplaint] = useState({
    customerName: "",
    phone: "",
    alternatePhone: "",
    email: "",
    address: "",
    city: "",
    pincode: "",
    landmark: "",
    category: "",
    
    subject: "",
    description: "",
    serviceDate: "",
    serviceTime: "As Soon As Possible",
    source: "Phone",
    assignmentMethod: "later",
    technician: ""
  });

  // Temporary technician data

  const technicians = [
    {
      id: 1,
      name: "Kumar",
      skill: "Network Technician"
    },
    {
      id: 2,
      name: "Ravi",
      skill: "Hardware Technician"
    },
    {
      id: 3,
      name: "Prakash",
      skill: "Software Technician"
    },
    {
      id: 4,
      name: "Vijay",
      skill: "Electrical Technician"
    }
  ];

  // Handle input changes

  const handleChange = (e) => {

    const { name, value } = e.target;

    setComplaint(prev => ({
      ...prev,
      [name]: value
    }));

  };

  // Register complaint

  const handleSubmit = (e) => {

    e.preventDefault();

    if (
      complaint.assignmentMethod === "manual" &&
      !complaint.technician
    ) {
      alert("Please select a technician");
      return;
    }

    const assignedTechnician =
      complaint.assignmentMethod === "manual"
        ? complaint.technician
        : "";

    onSave({
      ...complaint,
      technician: assignedTechnician,
      status: assignedTechnician
        ? "Assigned"
        : "Unassigned",
      createdAt: new Date().toISOString()
    });

  };

  return (

    <div className="complaint-form-card">

      {/* Form Header */}

      <div className="complaint-form-header">

        <div className="complaint-header-left">

          <div className="complaint-header-icon">
            <Headset size={28} />
          </div>

          <div>
            <h2>Register New Complaint</h2>
            <p>Customer Care – Incoming Call</p>
          </div>

        </div>

        <button
          type="button"
          className="complaint-close-btn"
          onClick={onClose}
          aria-label="Close complaint form"
        >
          <X size={22} />
        </button>

      </div>

      <form onSubmit={handleSubmit}>

        {/* CUSTOMER INFORMATION */}

        <section className="complaint-section">

          <div className="complaint-section-heading">
            <UserRound size={21} />
            <h3>01 — Customer Information</h3>
          </div>

          <div className="complaint-form-grid">

            <div className="complaint-field">
              <label>Customer Name *</label>
              <input
                type="text"
                name="customerName"
                placeholder="Enter full name"
                value={complaint.customerName}
                onChange={handleChange}
                required
              />
            </div>

            <div className="complaint-field">
              <label>Mobile Number *</label>
              <input
                type="tel"
                name="phone"
                placeholder="Enter 10 digit mobile number"
                pattern="[0-9]{10}"
                maxLength={10}
                value={complaint.phone}
                onChange={handleChange}
                required
              />
            </div>

            <div className="complaint-field">
              <label>Alternate Mobile Number</label>
              <input
                type="tel"
                name="alternatePhone"
                placeholder="Optional"
                pattern="[0-9]{10}"
                maxLength={10}
                value={complaint.alternatePhone}
                onChange={handleChange}
              />
            </div>

            <div className="complaint-field">
              <label>Email Address</label>
              <input
                type="email"
                name="email"
                placeholder="Optional"
                value={complaint.email}
                onChange={handleChange}
              />
            </div>

          </div>

        </section>

        {/* SERVICE LOCATION */}

        <section className="complaint-section">

          <div className="complaint-section-heading">
            <MapPin size={21} />
            <h3>02 — Service Location</h3>
          </div>

          <div className="complaint-form-grid">

            <div className="complaint-field full-width">
              <label>Full Address *</label>
              <textarea
                name="address"
                rows={3}
                placeholder="Door number, street and area"
                value={complaint.address}
                onChange={handleChange}
                required
              />
            </div>

            <div className="complaint-field">
              <label>City *</label>
              <input
                type="text"
                name="city"
                placeholder="Enter city"
                value={complaint.city}
                onChange={handleChange}
                required
              />
            </div>

            <div className="complaint-field">
              <label>Pincode *</label>
              <input
                type="text"
                name="pincode"
                placeholder="Enter 6 digit pincode"
                pattern="[0-9]{6}"
                maxLength={6}
                value={complaint.pincode}
                onChange={handleChange}
                required
              />
            </div>

            <div className="complaint-field full-width">
              <label>Nearby Landmark</label>
              <input
                type="text"
                name="landmark"
                placeholder="Nearby landmark"
                value={complaint.landmark}
                onChange={handleChange}
              />
            </div>

          </div>

        </section>

        {/* COMPLAINT INFORMATION */}

        <section className="complaint-section">

          <div className="complaint-section-heading">
            <ClipboardList size={21} />
            <h3>03 — Complaint Information</h3>
          </div>

          <div className="complaint-form-grid">

            <div className="complaint-field">
              <label>Complaint Category *</label>

              <select
                name="category"
                value={complaint.category}
                onChange={handleChange}
                required
              >
                <option value="">Select Category</option>
                <option>Internet Connectivity</option>
                <option>Network Failure</option>
                <option>Hardware Issue</option>
                <option>Software Issue</option>
                <option>Router Installation</option>
                <option>CCTV Service</option>
                <option>Electrical Issue</option>
                <option>Other</option>
              </select>

            </div>

            

            <div className="complaint-field full-width">
              <label>Complaint Subject *</label>
              <input
                type="text"
                name="subject"
                placeholder="Example: Internet not working"
                value={complaint.subject}
                onChange={handleChange}
                required
              />
            </div>

            <div className="complaint-field full-width">
              <label>Complaint Description *</label>
              <textarea
                name="description"
                rows={4}
                placeholder="Describe the customer's issue..."
                value={complaint.description}
                onChange={handleChange}
                required
              />
            </div>

          </div>

        </section>

        {/* SERVICE SCHEDULE */}

        <section className="complaint-section">

          <div className="complaint-section-heading">
            <CalendarDays size={21} />
            <h3>04 — Service Schedule</h3>
          </div>

          <div className="complaint-form-grid">

            <div className="complaint-field">
              <label>Preferred Service Date</label>
              <input
                type="date"
                name="serviceDate"
                min={new Date().toLocaleDateString("en-CA")}
                value={complaint.serviceDate}
                onChange={handleChange}
              />
            </div>

            <div className="complaint-field">
              <label>Preferred Time</label>

              <select
                name="serviceTime"
                value={complaint.serviceTime}
                onChange={handleChange}
              >
                <option>As Soon As Possible</option>
                <option>9 AM - 12 PM</option>
                <option>12 PM - 3 PM</option>
                <option>3 PM - 6 PM</option>
              </select>

            </div>

          </div>

        </section>

        {/* JOB ASSIGNMENT */}

        <section className="complaint-section">

          <div className="complaint-section-heading">
            <UserCheck size={21} />
            <h3>05 — Job Assignment</h3>
          </div>

          <div className="complaint-source-box">

            <PhoneCall size={20} />

            <span>Complaint Source</span>

            <strong>Phone Call</strong>

          </div>

          <div className="assignment-options">

            <label
              className={`assignment-option ${
                complaint.assignmentMethod === "manual"
                  ? "selected"
                  : ""
              }`}
            >
              <input
                type="radio"
                name="assignmentMethod"
                value="manual"
                checked={complaint.assignmentMethod === "manual"}
                onChange={handleChange}
              />

              <div>
                <strong>Manual Assignment</strong>
                <small>Select a technician manually.</small>
              </div>

            </label>

            <label
              className={`assignment-option ${
                complaint.assignmentMethod === "auto"
                  ? "selected"
                  : ""
              }`}
            >
              <input
                type="radio"
                name="assignmentMethod"
                value="auto"
                checked={complaint.assignmentMethod === "auto"}
                onChange={handleChange}
              />

              <div>
                <strong>Automatic Assignment</strong>
                <small>Automatic assignment requested.</small>
              </div>

            </label>

            <label
              className={`assignment-option ${
                complaint.assignmentMethod === "later"
                  ? "selected"
                  : ""
              }`}
            >
              <input
                type="radio"
                name="assignmentMethod"
                value="later"
                checked={complaint.assignmentMethod === "later"}
                onChange={handleChange}
              />

              <div>
                <strong>Assign Later</strong>
                <small>Add complaint to the waiting queue.</small>
              </div>

            </label>

          </div>

          {complaint.assignmentMethod === "manual" && (

            <div className="complaint-field">

              <label>Select Technician *</label>

              <select
                name="technician"
                value={complaint.technician}
                onChange={handleChange}
                required
              >

                <option value="">Select Technician</option>

                {technicians.map(tech => (

                  <option key={tech.id} value={tech.name}>
                    {tech.name} - {tech.skill}
                  </option>

                ))}

              </select>

            </div>

          )}

          {complaint.assignmentMethod === "auto" && (

            <div className="assignment-info">
              Automatic assignment engine will be connected
              later. Until then, the complaint will remain
              in the unassigned queue.
            </div>

          )}

        </section>

        {/* FORM ACTIONS */}

        <div className="complaint-form-actions">

          <button
            type="button"
            className="complaint-cancel-btn"
            onClick={onClose}
          >
            Cancel
          </button>

          <button
            type="submit"
            className="complaint-submit-btn"
          >
            <ClipboardList size={19} />
            Register Complaint
          </button>

        </div>

      </form>

    </div>

  );

}

export default ComplaintForm;
