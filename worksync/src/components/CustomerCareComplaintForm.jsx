import { useState } from "react";

import {
  Headset,
  X,
  UserRound,
  MapPin,
  ClipboardList,
  CalendarDays,
  UserCheck,
  PhoneCall,
  ShieldCheck
} from "lucide-react";

const categories = [
  "Internet Connectivity",
  "Network Failure",
  "Hardware Issue",
  "Software Issue",
  "Router Installation",
  "CCTV Service",
  "Electrical Issue",
  "Other"
];

function getLocalDate() {
  const date = new Date();

  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0")
  ].join("-");
}

function customerDetails(customer) {
  return {
    customerName: customer?.name || "",
    phone: customer?.phone || "",
    alternatePhone: customer?.alternatePhone || "",
    email: customer?.email || "",
    address: customer?.address || "",
    city: customer?.city || "",
    pincode: customer?.pincode || "",
    landmark: customer?.landmark || ""
  };
}

function CustomerCareComplaintForm({
  customers = [],
  initialCustomer = null,
  initialPhone = "",
  context = {},
  onClose,
  onSave
}) {

  const [complaint, setComplaint] = useState(() => {

    const customer =
      initialCustomer ||
      customers.find(
        (item) => item.phone === initialPhone
      );

    return {
      ...customerDetails(customer),

      phone: customer?.phone || initialPhone,

      category: "",
      priority: "Medium",
      subject: "",
      description: "",

      serviceDate: "",
      serviceTime: "As Soon As Possible",

      source: "Phone",

      assignmentMethod: "later",
      technician: "",

      followupId: context.followupId || "",

      relatedComplaintId:
        context.relatedComplaintId || ""
    };

  });

  const [error, setError] = useState("");

  const existingCustomer = customers.find(
    (item) => item.phone === complaint.phone
  );

  const lockedCustomer = Boolean(
    context.followupId ||
    context.relatedComplaintId
  );

  /* ==========================================
     HANDLE FORM INPUTS
  ========================================== */

  function handleChange(event) {

    const { name, value } = event.target;

    setError("");

    if (name === "phone") {

      const mobile = value
        .replace(/\D/g, "")
        .slice(0, 10);

      setComplaint((previous) => {

        const matchedCustomer = customers.find(
          (item) => item.phone === mobile
        );

        if (matchedCustomer) {

          return {
            ...previous,
            ...customerDetails(matchedCustomer),
            phone: mobile
          };

        }

        const oldCustomer = customers.find(
          (item) =>
            item.phone === previous.phone
        );

        if (oldCustomer) {

          return {
            ...previous,
            ...customerDetails(null),
            phone: mobile
          };

        }

        return {
          ...previous,
          phone: mobile
        };

      });

      return;

    }

    if (
      name === "alternatePhone" ||
      name === "pincode"
    ) {

      setComplaint((previous) => ({

        ...previous,

        [name]: value
          .replace(/\D/g, "")
          .slice(
            0,
            name === "pincode" ? 6 : 10
          )

      }));

      return;

    }

    setComplaint((previous) => ({
      ...previous,
      [name]: value
    }));

  }

  /* ==========================================
     SUBMIT COMPLAINT
  ========================================== */

  function handleSubmit(event) {

    event.preventDefault();

    setError("");

    if (!/^\d{10}$/.test(complaint.phone)) {

      setError(
        "Enter a valid 10-digit mobile number."
      );

      return;

    }

    if (
      !complaint.customerName.trim() ||
      !complaint.address.trim() ||
      !complaint.city.trim() ||
      !complaint.category ||
      !complaint.subject.trim() ||
      !complaint.description.trim()
    ) {

      setError(
        "Please complete all required fields."
      );

      return;

    }

    if (!/^\d{6}$/.test(complaint.pincode)) {

      setError("Enter a valid 6-digit pincode.");

      return;

    }

    if (
      complaint.serviceDate &&
      complaint.serviceDate < getLocalDate()
    ) {

      setError(
        "Service date cannot be in the past."
      );

      return;

    }

    const result = onSave({

      ...complaint,

      customerName:
        complaint.customerName.trim(),

      email: complaint.email.trim(),

      address: complaint.address.trim(),

      city: complaint.city.trim(),

      landmark: complaint.landmark.trim(),

      subject: complaint.subject.trim(),

      description:
        complaint.description.trim(),

      assignmentMethod: "later",

      technician: "",

      status: "Unassigned",

      createdAt: new Date().toISOString()

    });

    if (result) {
      setError(result);
    }

  }

  /* ==========================================
     MAIN COMPLAINT FORM
  ========================================== */

  return (

    <section className="cc-panel cc-white-form cc-registration">

      {/* HEADER */}

      <div className="cc-registration-header">

        <div className="cc-registration-heading">

          <div className="cc-registration-icon">
            <Headset size={28} />
          </div>

          <div>

            <h2>Register New Complaint</h2>

            <p>
              Customer Care – Phone & Walk-in Support
            </p>

          </div>

        </div>

        <button
          type="button"
          className="cc-close-btn"
          aria-label="Close complaint form"
          onClick={onClose}
        >
          <X size={22} />
        </button>

      </div>

      {error && (

        <div
          className="cc-registration-error"
          role="alert"
        >
          {error}
        </div>

      )}

      <form onSubmit={handleSubmit}>

        {/* =================================
            CUSTOMER INFORMATION
        ================================= */}

        <section className="cc-registration-section">

          <div className="cc-registration-section-title">

            <UserRound size={21} />

            <h3>01 — Customer Information</h3>

          </div>

          <div className="cc-form-grid">

            <label>

              Mobile Number *

              <input
                type="tel"
                name="phone"
                inputMode="numeric"
                placeholder="Enter 10-digit mobile number"
                pattern="[0-9]{10}"
                maxLength={10}
                value={complaint.phone}
                onChange={handleChange}
                readOnly={lockedCustomer}
                required
              />

            </label>

            <label>

              Customer Name *

              <input
                type="text"
                name="customerName"
                placeholder="Enter full name"
                value={complaint.customerName}
                onChange={handleChange}
                readOnly={Boolean(existingCustomer)}
                required
              />

            </label>

            {complaint.phone.length === 10 && (

              <div
                className={`cc-full-width cc-customer-lookup ${
                  existingCustomer
                    ? "cc-existing-customer"
                    : "cc-new-customer"
                }`}
              >

                <UserCheck size={20} />

                {existingCustomer ? (

                  <div>

                    <strong>
                      Existing Customer Found
                    </strong>

                    <p>
                      Customer ID: {existingCustomer.id}
                      {" | "}
                      {existingCustomer.channel} Customer
                    </p>

                  </div>

                ) : (

                  <div>

                    <strong>New Customer</strong>

                    <p>

                      A new customer ID will be created
                      when the complaint is registered.

                    </p>

                  </div>

                )}

              </div>

            )}

            <label>

              Alternate Mobile Number

              <input
                type="tel"
                name="alternatePhone"
                inputMode="numeric"
                placeholder="Optional"
                pattern="[0-9]{10}"
                maxLength={10}
                value={complaint.alternatePhone}
                onChange={handleChange}
              />

            </label>

            <label>

              Email Address

              <input
                type="email"
                name="email"
                placeholder="Optional"
                value={complaint.email}
                onChange={handleChange}
              />

            </label>

          </div>

        </section>

        {/* =================================
            SERVICE LOCATION
        ================================= */}

        <section className="cc-registration-section">

          <div className="cc-registration-section-title">

            <MapPin size={21} />

            <h3>02 — Service Location</h3>

          </div>

          <div className="cc-form-grid">

            <label className="cc-full-width">

              Full Address *

              <textarea
                name="address"
                rows={3}
                placeholder="Door number, street and area"
                value={complaint.address}
                onChange={handleChange}
                required
              />

            </label>

            <label>

              City *

              <input
                type="text"
                name="city"
                placeholder="Enter city"
                value={complaint.city}
                onChange={handleChange}
                required
              />

            </label>

            <label>

              Pincode *

              <input
                type="text"
                name="pincode"
                inputMode="numeric"
                placeholder="Enter 6-digit pincode"
                pattern="[0-9]{6}"
                maxLength={6}
                value={complaint.pincode}
                onChange={handleChange}
                required
              />

            </label>

            <label className="cc-full-width">

              Nearby Landmark

              <input
                type="text"
                name="landmark"
                placeholder="Nearby landmark"
                value={complaint.landmark}
                onChange={handleChange}
              />

            </label>

          </div>

        </section>

        {/* =================================
            COMPLAINT INFORMATION
        ================================= */}

        <section className="cc-registration-section">

          <div className="cc-registration-section-title">

            <ClipboardList size={21} />

            <h3>03 — Complaint Information</h3>

          </div>

          <div className="cc-form-grid">

            <label>

              Complaint Category *

              <select
                name="category"
                value={complaint.category}
                onChange={handleChange}
                required
              >

                <option value="">
                  Select Category
                </option>

                {categories.map((category) => (

                  <option
                    key={category}
                    value={category}
                  >
                    {category}
                  </option>

                ))}

              </select>

            </label>

            <label>

              Priority *

              <select
                name="priority"
                value={complaint.priority}
                onChange={handleChange}
                required
              >
                <option>Low</option>
                <option>Medium</option>
                <option>High</option>
                <option>Critical</option>
              </select>

            </label>

            <label>

              Complaint Source *

              <select
                name="source"
                value={complaint.source}
                onChange={handleChange}
                required
              >

                <option value="Phone">
                  Phone Call
                </option>

                <option value="Walk-in">
                  Walk-in Customer
                </option>

              </select>

            </label>

            <label>

              Customer Registration Channel

              <input
                value={
                  existingCustomer
                    ? existingCustomer.channel
                    : "Offline – New Customer"
                }
                readOnly
              />

            </label>

            {complaint.followupId && (

              <label>

                Related Follow-up ID

                <input
                  value={complaint.followupId}
                  readOnly
                />

              </label>

            )}

            {complaint.relatedComplaintId && (

              <label>

                Previous Complaint Reference

                <input
                  value={
                    complaint.relatedComplaintId
                  }
                  readOnly
                />

              </label>

            )}

            <label className="cc-full-width">

              Complaint Subject *

              <input
                type="text"
                name="subject"
                placeholder="Example: Internet not working"
                value={complaint.subject}
                onChange={handleChange}
                required
              />

            </label>

            <label className="cc-full-width">

              Complaint Description *

              <textarea
                name="description"
                rows={4}
                placeholder="Describe the customer's issue..."
                value={complaint.description}
                onChange={handleChange}
                required
              />

            </label>

          </div>

        </section>

        {/* =================================
            SERVICE SCHEDULE
        ================================= */}

        <section className="cc-registration-section">

          <div className="cc-registration-section-title">

            <CalendarDays size={21} />

            <h3>04 — Service Schedule</h3>

          </div>

          <div className="cc-form-grid">

            <label>

              Preferred Service Date

              <input
                type="date"
                name="serviceDate"
                min={getLocalDate()}
                value={complaint.serviceDate}
                onChange={handleChange}
              />

            </label>

            <label>

              Preferred Time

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

            </label>

          </div>

        </section>

        {/* =================================
            JOB ASSIGNMENT
        ================================= */}

        <section className="cc-registration-section">

          <div className="cc-registration-section-title">

            <UserCheck size={21} />

            <h3>05 — Job Assignment</h3>

          </div>

          <div className="cc-assignment-source">

            <PhoneCall size={20} />

            <span>Complaint Source</span>

            <strong>

              {complaint.source === "Phone"
                ? "Phone Call"
                : "Walk-in Customer"}

            </strong>

          </div>

          <div className="cc-dispatcher-info">

            <ShieldCheck size={24} />

            <div>

              <h4>Pending Dispatcher Assignment</h4>

              <p>

                The complaint will be added to the
                unassigned job queue. Dispatcher
                will assign a suitable technician
                after backend integration.

              </p>

            </div>

          </div>

          <div className="cc-form-grid">

            <label>

              Assignment Status

              <input
                value="Unassigned"
                readOnly
              />

            </label>

            <label>

              Technician

              <input
                value="Not Assigned"
                readOnly
              />

            </label>

          </div>

        </section>

        {/* FORM ACTIONS */}

        <div className="cc-form-actions">

          <button
            type="button"
            className="cc-cancel-btn"
            onClick={onClose}
          >
            <X size={17} />
            Cancel
          </button>

          <button
            type="submit"
            className="cc-primary-btn"
          >
            <ClipboardList size={19} />
            Register Complaint
          </button>

        </div>

      </form>

    </section>

  );

}

export default CustomerCareComplaintForm;