import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";

import {
  Headset,
  X,
  UserRound,
  MapPin,
  ClipboardList,
  CalendarDays,
  UserCheck,
  PhoneCall,
  Search,
  CheckCircle,
  UserPlus
} from "lucide-react";

import {
  API_BASE_URL,
  getAdminAuthorization,
  clearAdminAuth
} from "../services/adminAuth";

import { getCsrfToken } from "../services/employeeService";

// Backend API Request

async function apiRequest(path, method = "GET", body, token) {

  const authorization = getAdminAuthorization();

  if (!authorization) {
    const error = new Error("Please login again.");
    error.status = 401;
    throw error;
  }

  const headers = {
    Authorization: authorization,
    Accept: "application/json"
  };

  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  if (token) {
    headers["X-CSRF-TOKEN"] = token;
  }

  const response = await fetch(
    `${API_BASE_URL}${path}`,
    {
      method,
      headers,
      credentials: "include",
      cache: "no-store",
      body: body === undefined
        ? undefined
        : JSON.stringify(body)
    }
  );

  if (!response.ok) {

    const messages = {
      400: "Invalid information. Check the entered details.",
      401: "Please login again.",
      403: "Access denied or invalid security token.",
      404: "Record not found.",
      409: "Record already exists or data conflict."
    };

    const error = new Error(
      messages[response.status] ||
      `Server error (${response.status})`
    );

    error.status = response.status;

    throw error;
  }

  return response.json();
}

function AdminComplaintForm({ onClose, onSaved }) {

  const navigate = useNavigate();

  const requestLock = useRef(false);

  const [customer, setCustomer] = useState(null);

  const [verifiedPhone, setVerifiedPhone] =
    useState("");

  const [searching, setSearching] = useState(false);

  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");

  const [blocked, setBlocked] = useState(false);

  const [complaint, setComplaint] = useState({

    customerName: "",
    phone: "",
    email: "",
    address: "",
    city: "",
    pincode: "",
    landmark: "",
    category: "",
    subject: "",
    description: "",
    serviceDate: ""

  });

  const busy = searching || saving;

  const customerVerified =
    verifiedPhone !== "" &&
    verifiedPhone === complaint.phone;

  const today = new Date();

  const minimumDate = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0")
  ].join("-");

  // Input Changes

  const handleChange = (e) => {

    const { name, value } = e.target;

    setError("");

    if (name === "phone") {

      setCustomer(null);

      setVerifiedPhone("");

      setComplaint(prev => ({
        ...prev,
        phone: value.replace(/\D/g, "").slice(0, 10),
        customerName: "",
        email: "",
        address: "",
        city: "",
        pincode: "",
        landmark: ""
      }));

      return;
    }

    setComplaint(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Handle API Error

  const handleError = (exception) => {

    if (exception.status === 401) {

      clearAdminAuth();

      navigate("/", { replace: true });

      return;
    }

    setError(
      exception.message ||
      "Unable to connect to WorkSync server."
    );
  };

  // Search Existing Customer

  const searchCustomer = async () => {

    if (requestLock.current || blocked) return;

    if (!/^[0-9]{10}$/.test(complaint.phone)) {

      setError("Enter a valid 10 digit mobile number.");

      return;
    }

    requestLock.current = true;

    setSearching(true);

    setError("");

    setCustomer(null);

    setVerifiedPhone("");

    try {

      const result = await apiRequest(
        `/customers/phone/${complaint.phone}`
      );

      if (!result?.id) {
        throw new Error("Invalid customer data.");
      }

      setCustomer(result);

      setVerifiedPhone(complaint.phone);

      setComplaint(prev => ({

        ...prev,

        customerName: result.name || "",

        email: result.email || "",

        address: result.address || "",

        city: result.city || "",

        pincode: result.pincode || "",

        landmark: ""

      }));

    } catch (exception) {

      if (exception.status === 404) {

        // New Customer

        setCustomer(null);

        setVerifiedPhone(complaint.phone);

      } else {

        handleError(exception);

      }

    } finally {

      requestLock.current = false;

      setSearching(false);

    }
  };

  // Register Complaint

  const handleSubmit = async (e) => {

    e.preventDefault();

    if (requestLock.current || blocked) return;

    setError("");

    if (!customerVerified) {

      setError("Search customer mobile number first.");

      return;
    }

    if (
      !complaint.customerName.trim() ||
      !complaint.address.trim() ||
      !complaint.city.trim() ||
      !complaint.category.trim() ||
      !complaint.subject.trim() ||
      !complaint.description.trim()
    ) {

      setError("Please complete all mandatory fields.");

      return;
    }

    if (!/^[0-9]{6}$/.test(complaint.pincode)) {

      setError("Enter a valid 6 digit pincode.");

      return;
    }

    if (
      complaint.serviceDate &&
      complaint.serviceDate < minimumDate
    ) {

      setError("Preferred service date cannot be in the past.");

      return;
    }

    const fullAddress = [

      complaint.address.trim(),

      complaint.city.trim(),

      complaint.pincode,

      complaint.landmark.trim()
        ? `Landmark: ${complaint.landmark.trim()}`
        : ""

    ].filter(Boolean).join(", ");

    const fullDescription =
      `Subject: ${complaint.subject.trim()}\n\n` +
      complaint.description.trim();

    if (
      fullAddress.length > 500 ||
      fullDescription.length > 2000
    ) {

      setError("Address or complaint description is too long.");

      return;
    }

    requestLock.current = true;

    setSaving(true);

    let savedCustomer = customer;

    let customerWriteStarted = false;

    let jobWriteStarted = false;

    try {

      // Get Fresh CSRF Token

      const token = await getCsrfToken();

      if (!token) {
        throw new Error("Unable to obtain security token.");
      }

      // Register New Customer

      if (!savedCustomer) {

        customerWriteStarted = true;

        savedCustomer = await apiRequest(
          "/customers/add",
          "POST",
          {
            name: complaint.customerName.trim(),

            phone: complaint.phone,

            email: complaint.email.trim() || null,

            address: complaint.address.trim(),

            city: complaint.city.trim(),

            pincode: complaint.pincode
          },
          token
        );

        if (!savedCustomer?.id) {

          throw new Error(
            "Customer registration could not be confirmed."
          );
        }

        setCustomer(savedCustomer);

      }

      // Register Service Complaint

      jobWriteStarted = true;

      const savedJob = await apiRequest(
        "/jobs/add",
        "POST",
        {
          customerId: savedCustomer.id,

          problemType: complaint.category,

          description: fullDescription,

          address: fullAddress,

          location: complaint.city.trim(),

          preferredDate: complaint.serviceDate || null,

          source: "CALL_CENTER"
        },
        token
      );

      if (!savedJob?.id || !savedJob?.ticketId) {

        throw new Error(
          "Complaint registration could not be confirmed."
        );
      }

      // Return Backend Generated Job

      onSaved(savedJob);

    } catch (exception) {

      if (exception.status === 401) {

        handleError(exception);

      } else if (
        jobWriteStarted &&
        (!exception.status || exception.status >= 500)
      ) {

        setBlocked(true);

        setError(
          "Complaint registration could not be confirmed. " +
          "Close this form and refresh the job list before " +
          "registering again to avoid duplicate complaints."
        );

      } else if (
        customerWriteStarted &&
        !savedCustomer
      ) {

        setVerifiedPhone("");

        setError(
          "Customer registration could not be completed. " +
          "Search the phone number again before retrying."
        );

      } else {

        handleError(exception);

      }

    } finally {

      requestLock.current = false;

      setSaving(false);

    }
  };

  return (

    <div className="complaint-form-card">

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
          disabled={busy}
          aria-label="Close complaint form"
        >
          <X size={22} />
        </button>

      </div>

      <form onSubmit={handleSubmit}>

        {/* Customer Information */}

        <section className="complaint-section">

          <div className="complaint-section-heading">
            <UserRound size={21} />
            <h3>01 — Customer Information</h3>
          </div>

          <div className="complaint-form-grid">

            <div className="complaint-field full-width">

              <label>Mobile Number *</label>

              <div style={{
                display: "flex",
                gap: "10px",
                flexWrap: "wrap"
              }}>

                <input
                  type="tel"
                  name="phone"
                  placeholder="Enter 10 digit mobile number"
                  value={complaint.phone}
                  onChange={handleChange}
                  pattern="[0-9]{10}"
                  maxLength={10}
                  disabled={busy || blocked}
                  style={{ flex: 1 }}
                  required
                />

                <button
                  type="button"
                  className="register-complaint-btn"
                  onClick={searchCustomer}
                  disabled={busy || blocked}
                >
                  <Search size={18} />

                  {searching
                    ? "Searching..."
                    : "Search Customer"}

                </button>

              </div>

            </div>

            {customerVerified && (

              <div
                className="assignment-info"
                style={{
                  gridColumn: "1 / -1",
                  display: "flex",
                  alignItems: "center",
                  gap: "10px"
                }}
              >

                {customer
                  ? <CheckCircle size={21} />
                  : <UserPlus size={21} />
                }

                {customer
                  ? "Existing customer found."
                  : "New customer. Enter registration details."
                }

              </div>

            )}

            <div className="complaint-field">

              <label>Customer Name *</label>

              <input
                type="text"
                name="customerName"
                placeholder="Enter full name"
                value={complaint.customerName}
                onChange={handleChange}
                maxLength={255}
                readOnly={Boolean(customer)}
                disabled={!customerVerified || busy || blocked}
                required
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
                maxLength={255}
                readOnly={Boolean(customer)}
                disabled={!customerVerified || busy || blocked}
              />

            </div>

          </div>

        </section>

        {/* Service Location */}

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
                maxLength={500}
                disabled={busy || blocked}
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
                maxLength={255}
                disabled={busy || blocked}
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
                disabled={busy || blocked}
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
                maxLength={150}
                disabled={busy || blocked}
              />

            </div>

          </div>

        </section>

        {/* Complaint Information */}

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
                disabled={busy || blocked}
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
                <option>AC Repair</option>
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
                maxLength={150}
                disabled={busy || blocked}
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
                maxLength={1800}
                disabled={busy || blocked}
                required
              />

            </div>

          </div>

        </section>

        {/* Service Schedule */}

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
                min={minimumDate}
                value={complaint.serviceDate}
                onChange={handleChange}
                disabled={busy || blocked}
              />

            </div>

          </div>

        </section>

        {/* Job Assignment */}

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

            <label className="assignment-option selected">

              <input
                type="radio"
                checked
                readOnly
              />

              <div>

                <strong>Assign Later</strong>

                <small>
                  Add complaint to the waiting queue.
                </small>

              </div>

            </label>

          </div>

          <div className="assignment-info">

            Ticket ID will be generated automatically.

            Technician allocation will be handled
            from the waiting queue.

          </div>

        </section>

        {error && (

          <div
            role="alert"
            style={{
              background: "#fef2f2",
              color: "#b91c1c",
              padding: "14px",
              borderRadius: "8px",
              marginBottom: "15px"
            }}
          >

            {error}

          </div>

        )}

        {/* Form Actions */}

        <div className="complaint-form-actions">

          <button
            type="button"
            className="complaint-cancel-btn"
            onClick={onClose}
            disabled={busy}
          >
            Cancel
          </button>

          <button
            type="submit"
            className="complaint-submit-btn"
            disabled={
              busy ||
              !customerVerified ||
              blocked
            }
          >

            <ClipboardList size={19} />

            {saving
              ? "Registering Complaint..."
              : "Register Complaint"
            }

          </button>

        </div>

      </form>

    </div>

  );
}

export default AdminComplaintForm;