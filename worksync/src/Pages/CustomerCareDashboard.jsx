import { useState, useEffect, useRef } from "react";

import CustomerCareSidebar from "../components/CustomerCareSidebar";

import CustomerFollowups from "../components/CustomerFollowups";

import CustomerCareComplaintForm from "../components/CustomerCareComplaintForm";

import {
  ClipboardList,
  ClipboardPlus,
  Users,
  Clock,
  UserCheck,
  UserRound,
  PhoneCall,
  CheckCircle,
  Headset,
  CalendarDays,
  Search,
  ArrowRight,
  ArrowLeft,
  Eye,
  X,
  ShieldCheck,
  Globe,
  RefreshCw
} from "lucide-react";

/* ==========================================
   DATE FUNCTION
========================================== */

function getToday() {
  return new Date().toLocaleDateString("en-IN");
}

/* ==========================================
   CUSTOMER DATA
========================================== */

const initialCustomers = [
  {
    id: "CUS-001",
    name: "Demo Customer 01",
    phone: "0000000001",
    email: "customer1@example.com",
    city: "Coimbatore",
    address: "Gandhipuram",
    channel: "Offline",
    registeredDate: getToday()
  },
  {
    id: "CUS-002",
    name: "Demo Customer 02",
    phone: "0000000002",
    email: "customer2@example.com",
    city: "Coimbatore",
    address: "Peelamedu",
    channel: "Offline",
    registeredDate: getToday()
  },
  {
    id: "CUS-003",
    name: "Demo Customer 03",
    phone: "0000000003",
    email: "customer3@example.com",
    city: "Coimbatore",
    address: "Saravanampatti",
    channel: "Online",
    registeredDate: getToday()
  },
  {
    id: "CUS-004",
    name: "Demo Customer 04",
    phone: "0000000004",
    email: "customer4@example.com",
    city: "Coimbatore",
    address: "Singanallur",
    channel: "Online",
    registeredDate: getToday()
  }
];

/* ==========================================
   COMPLAINT DATA
========================================== */

const initialComplaints = [
  {
    id: "WS-1001",
    customerId: "CUS-001",
    customer: "Demo Customer 01",
    phone: "0000000001",
    category: "Network",
    subject: "Internet connection issue",
    description:
      "Internet connection frequently disconnects.",
    address: "Gandhipuram, Coimbatore",
    source: "Phone",
    priority: "High",
    technician: "Kumar",
    status: "Assigned",
    assignmentMethod: "Manual",
    date: getToday()
  },
  {
    id: "WS-1002",
    customerId: "CUS-002",
    customer: "Demo Customer 02",
    phone: "0000000002",
    category: "Hardware",
    subject: "Computer not working",
    description: "Computer is not switching on.",
    address: "Peelamedu, Coimbatore",
    source: "Phone",
    priority: "Medium",
    technician: "",
    status: "Unassigned",
    assignmentMethod: "",
    date: getToday()
  },
  {
    id: "WS-1003",
    customerId: "CUS-003",
    customer: "Demo Customer 03",
    phone: "0000000003",
    category: "Software",
    subject: "Software installation",
    description:
      "Customer requires software installation.",
    address: "Saravanampatti, Coimbatore",
    source: "Online",
    priority: "Medium",
    technician: "Prakash",
    status: "In Progress",
    assignmentMethod: "Automatic (Demo)",
    date: getToday()
  },
  {
    id: "WS-1004",
    customerId: "CUS-004",
    customer: "Demo Customer 04",
    phone: "0000000004",
    category: "Electrical",
    subject: "Electrical maintenance",
    description:
      "Electrical equipment requires maintenance.",
    address: "Singanallur, Coimbatore",
    source: "Online",
    priority: "High",
    technician: "",
    status: "Unassigned",
    assignmentMethod: "",
    date: getToday()
  }
];

const complaintStatuses = [
  "All",
  "Unassigned",
  "Assigned",
  "Accepted",
  "On the Way",
  "Arrived",
  "In Progress",
  "Resolved",
  "Closed",
  "Reopened"
];

const defaultFilters = {
  status: "All",
  source: "All",
  channel: "All",
  date: "All"
};

/* ==========================================
   REUSABLE SAFE MODAL
========================================== */

function SafeModal({
  title,
  subtitle,
  onClose,
  children,
  footer,
  wide = false
}) {

  const dialogRef = useRef(null);

  useEffect(() => {

    const dialog = dialogRef.current;

    if (!dialog) return;

    const previousOverflow =
      document.body.style.overflow;

    document.body.style.overflow = "hidden";

    if (!dialog.open) {
      dialog.showModal();
    }

    return () => {

      if (dialog.open) {
        dialog.close();
      }

      document.body.style.overflow =
        previousOverflow;

    };

  }, []);

  return (

    <dialog
      ref={dialogRef}
      className={`cc-modal cc-native-dialog ${
        wide ? "cc-profile-modal" : ""
      }`}
      aria-label={title}
      onCancel={(event) => {

        event.preventDefault();

        onClose();

      }}
      onClick={(event) => {

        if (
          event.target !== event.currentTarget
        ) return;

        const rect =
          event.currentTarget.getBoundingClientRect();

        const outside =
          event.clientX < rect.left ||
          event.clientX > rect.right ||
          event.clientY < rect.top ||
          event.clientY > rect.bottom;

        if (outside) {
          onClose();
        }

      }}
    >

      <div className="cc-modal-header">

        <div>

          <h2>{title}</h2>

          {subtitle && <p>{subtitle}</p>}

        </div>

        <button
          type="button"
          className="cc-close-btn"
          aria-label="Close popup"
          autoFocus
          onClick={onClose}
        >
          <X size={22} />
        </button>

      </div>

      <div className="cc-modal-body">

        {children}

      </div>

      <div className="cc-modal-footer">

        <button
          type="button"
          className="cc-cancel-btn"
          onClick={onClose}
        >
          <X size={16} />
          Cancel
        </button>

        {footer}

      </div>

    </dialog>

  );

}

/* ==========================================
   MAIN CUSTOMER CARE COMPONENT
========================================== */

function CustomerCareDashboard() {

  const [activePage, setActivePage] =
    useState("Dashboard");

  const [customers, setCustomers] =
    useState(initialCustomers);

  const [complaints, setComplaints] =
    useState(initialComplaints);

  const [followups, setFollowups] =
    useState([]);

  const [followupFilters, setFollowupFilters] =
    useState({
      search: "",
      status: "All"
    });

  const [filters, setFilters] =
    useState({ ...defaultFilters });

  const [ticketSearch, setTicketSearch] =
    useState("");

  const [customerSearch, setCustomerSearch] =
    useState("");

  const [phone, setPhone] =
    useState("");

  const [searchedPhone, setSearchedPhone] =
    useState("");

  const [searchMessage, setSearchMessage] =
    useState("");

  const [notification, setNotification] =
    useState("");

  const [viewCustomer, setViewCustomer] =
    useState(null);

  const [selectedComplaint, setSelectedComplaint] =
    useState(null);

  const [pageHistory, setPageHistory] =
    useState([]);

  const [registration, setRegistration] =
    useState({
      key: 0,
      customer: null,
      phone: "",
      context: {}
    });

  const today = getToday();

  const foundCustomer = customers.find(
    (item) => item.phone === searchedPhone
  );

  /* ==========================================
     RESET REGISTRATION FORM
  ========================================== */

  function resetRegistration() {

    setRegistration((previous) => ({

      key: previous.key + 1,

      customer: null,

      phone: "",

      context: {}

    }));

  }

  /* ==========================================
     CUSTOMER SEARCH CLEAR
  ========================================== */

  function clearCustomerSearch() {

    setPhone("");

    setSearchedPhone("");

    setSearchMessage("");

  }

  /* ==========================================
     PAGE NAVIGATION
  ========================================== */

  function changePage(page, options = {}) {

    if (page !== activePage) {

      setPageHistory((previous) => [

        ...previous,

        {
          page: activePage,
          filters: { ...filters },
          ticketSearch,
          customerSearch,
          phone,
          searchedPhone,
          searchMessage,
          viewCustomer
        }

      ]);

    }

    setActivePage(page);

    setFilters({
      ...defaultFilters,
      ...options
    });

    setTicketSearch("");

    setCustomerSearch("");

    clearCustomerSearch();

    setNotification("");

    setViewCustomer(null);

    setSelectedComplaint(null);

    resetRegistration();

  }

  /* ==========================================
     BACK BUTTON
  ========================================== */

  function goBack() {

    setViewCustomer(null);

    setSelectedComplaint(null);

    setNotification("");

    resetRegistration();

    if (pageHistory.length === 0) {

      setActivePage("Dashboard");

      setFilters({ ...defaultFilters });

      setTicketSearch("");

      setCustomerSearch("");

      clearCustomerSearch();

      return;

    }

    const previous =
      pageHistory[pageHistory.length - 1];

    setActivePage(previous.page);

    setFilters(previous.filters);

    setTicketSearch(previous.ticketSearch);

    setCustomerSearch(previous.customerSearch);

    setPhone(previous.phone);

    setSearchedPhone(previous.searchedPhone);

    setSearchMessage(previous.searchMessage);

    setViewCustomer(
      previous.viewCustomer || null
    );

    setPageHistory((items) =>
      items.slice(0, -1)
    );

  }

  /* ==========================================
     SEARCH EXISTING CUSTOMER
  ========================================== */

  function searchCustomer(event) {

    event.preventDefault();

    setSearchedPhone("");

    setSearchMessage("");

    if (!/^\d{10}$/.test(phone)) {

      setSearchMessage(
        "Enter a valid 10-digit mobile number."
      );

      return;

    }

    setSearchedPhone(phone);

    const customer = customers.find(
      (item) => item.phone === phone
    );

    setSearchMessage(

      customer

        ? `${customer.channel} customer found.`

        : "Customer not registered. You can register a new complaint."

    );

  }

  /* ==========================================
     OPEN COMPLAINT REGISTRATION

     Dashboard, customer profile and Follow-ups
     can all use this same form.
  ========================================== */

  function startComplaint(customer = null, context = {}) {

    if (activePage !== "New Complaint") {

      changePage("New Complaint");

    }

    setRegistration((previous) => ({

      key: previous.key + 1,

      customer,

      phone:
        customer?.phone ||
        context.phone ||
        "",

      context: {

        followupId:
          context.followupId || "",

        relatedComplaintId:
          context.relatedComplaintId || ""

      }

    }));

    setViewCustomer(null);

    setSelectedComplaint(null);

    setNotification("");

  }

  /* ==========================================
     REGISTER CUSTOMER AND COMPLAINT
  ========================================== */

  function registerComplaint(data) {

    if (!/^\d{10}$/.test(data.phone)) {

      return "Enter a valid mobile number.";

    }

    if (
      !data.customerName.trim() ||
      !data.address.trim() ||
      !data.city.trim() ||
      !data.category ||
      !data.subject.trim() ||
      !data.description.trim()
    ) {

      return "Complete all required fields.";

    }

    if (!/^\d{6}$/.test(data.pincode)) {

      return "Enter a valid 6-digit pincode.";

    }

    if (
      data.alternatePhone &&
      !/^\d{10}$/.test(data.alternatePhone)
    ) {

      return "Enter a valid alternate mobile number.";

    }

    if (
      !["Phone", "Walk-in"].includes(data.source)
    ) {

      return "Select a valid complaint source.";

    }

    /* FIND EXISTING CUSTOMER */

    const existingCustomer = customers.find(

      (item) => item.phone === data.phone

    );

    /* VALIDATE FOLLOW-UP REFERENCE */

    if (
      data.followupId &&
      (
        !existingCustomer ||
        !followups.some(
          (item) =>
            item.id === data.followupId &&
            item.customerId === existingCustomer.id
        )
      )
    ) {

      return "Invalid related follow-up.";

    }

    /* VALIDATE PREVIOUS COMPLAINT */

    if (
      data.relatedComplaintId &&
      (
        !existingCustomer ||
        !complaints.some(
          (item) =>
            item.id === data.relatedComplaintId &&
            item.customerId === existingCustomer.id
        )
      )
    ) {

      return "Invalid previous complaint reference.";

    }

    /* =================================
       CREATE NEW CUSTOMER IF REQUIRED
    ================================= */

    let customer = existingCustomer;

    const isNewCustomer = !existingCustomer;

    if (isNewCustomer) {

      const nextCustomerNumber = Math.max(

        0,

        ...customers.map(
          (item) => Number(
            item.id.split("-")[1]
          )
        )

      ) + 1;

      customer = {

        id:
          `CUS-${String(nextCustomerNumber)
            .padStart(3, "0")}`,

        name: data.customerName,

        phone: data.phone,

        alternatePhone:
          data.alternatePhone || "",

        email: data.email || "",

        address: data.address,

        city: data.city,

        pincode: data.pincode,

        landmark: data.landmark || "",

        channel: "Offline",

        registeredDate: getToday()

      };

    }

    /* =================================
       GENERATE COMPLAINT TICKET ID
    ================================= */

    const nextTicketNumber = Math.max(

      1000,

      ...complaints.map(
        (item) =>
          Number(item.id.split("-")[1])
      )

    ) + 1;

    const newComplaint = {

      ...data,

      id: `WS-${nextTicketNumber}`,

      customerId: customer.id,

      customer: customer.name,

      customerName: customer.name,

      phone: customer.phone,

      status: "Unassigned",

      technician: "",

      assignmentMethod: "later",

      date: getToday(),

      createdAt: new Date().toISOString()

    };

    /* SAVE CUSTOMER ONLY IF NEW */

    if (isNewCustomer) {

      setCustomers((previous) => [

        ...previous,

        customer

      ]);

    }

    /* SAVE COMPLAINT */

    setComplaints((previous) => [

      newComplaint,

      ...previous

    ]);

    /* OPEN COMPLAINT TRACKING */

    setActivePage("Complaint Tracking");

    setFilters({ ...defaultFilters });

    setTicketSearch("");

    setCustomerSearch("");

    clearCustomerSearch();

    setViewCustomer(null);

    setSelectedComplaint(null);

    resetRegistration();

    setNotification(

      isNewCustomer

        ? `Customer ${customer.id} and complaint ${newComplaint.id} registered successfully.`

        : `Complaint registered successfully. Ticket ID: ${newComplaint.id}`

    );

    return "";

  }

  /* ==========================================
     DASHBOARD STATISTICS
  ========================================== */

  const todayComplaints = complaints.filter(
    (item) => item.date === today
  );

  const statistics = [

    {
      title: "Today's Complaints",
      value: todayComplaints.length,
      icon: ClipboardList,
      color: "blue",
      page: "Complaint Tracking",
      options: { date: "Today" }
    },

    {
      title: "Phone Complaints Today",
      value: todayComplaints.filter(
        (item) => item.source === "Phone"
      ).length,
      icon: Headset,
      color: "purple",
      page: "Complaint Tracking",
      options: {
        source: "Phone",
        date: "Today"
      }
    },

    {
      title: "Walk-in Complaints Today",
      value: todayComplaints.filter(
        (item) => item.source === "Walk-in"
      ).length,
      icon: UserRound,
      color: "orange",
      page: "Complaint Tracking",
      options: {
        source: "Walk-in",
        date: "Today"
      }
    },

    {
      title: "Online Complaints Today",
      value: todayComplaints.filter(
        (item) => item.source === "Online"
      ).length,
      icon: Globe,
      color: "cyan",
      page: "Complaint Tracking",
      options: {
        source: "Online",
        date: "Today"
      }
    },

    {
      title: "Total Customers",
      value: customers.length,
      icon: Users,
      color: "blue",
      page: "Customers"
    },

    {
      title: "Offline Customers",
      value: customers.filter(
        (item) => item.channel === "Offline"
      ).length,
      icon: UserRound,
      color: "orange",
      page: "Customers",
      options: {
        channel: "Offline"
      }
    },

    {
      title: "Online Customers",
      value: customers.filter(
        (item) => item.channel === "Online"
      ).length,
      icon: UserCheck,
      color: "cyan",
      page: "Customers",
      options: {
        channel: "Online"
      }
    },

    {
      title: "Unassigned Complaints",
      value: complaints.filter(
        (item) => item.status === "Unassigned"
      ).length,
      icon: Clock,
      color: "orange",
      page: "Complaint Tracking",
      options: {
        status: "Unassigned"
      }
    },

    {
      title: "Assigned Jobs",
      value: complaints.filter(
        (item) => item.status === "Assigned"
      ).length,
      icon: UserCheck,
      color: "blue",
      page: "Complaint Tracking",
      options: {
        status: "Assigned"
      }
    },

    {
      title: "In Progress",
      value: complaints.filter(
        (item) => item.status === "In Progress"
      ).length,
      icon: RefreshCw,
      color: "purple",
      page: "Complaint Tracking",
      options: {
        status: "In Progress"
      }
    },

    {
      title: "Resolved Today",
      value: complaints.filter(
        (item) => item.resolvedDate === today
      ).length,
      icon: CheckCircle,
      color: "green",
      page: "Complaint Tracking",
      options: {
        date: "Resolved Today"
      }
    },

    {
      title: "Open Follow-ups",
      value: followups.filter(
        (item) => item.status !== "Completed"
      ).length,
      icon: PhoneCall,
      color: "purple",
      page: "Follow-ups"
    }

  ];

  /* ==========================================
     CUSTOMER FILTERS
  ========================================== */

  const filteredCustomers = customers.filter(
    (item) => {

      const matchesSearch = [

        item.id,
        item.name,
        item.phone,
        item.email,
        item.city

      ].some((value) =>

        String(value || "")
          .toLowerCase()
          .includes(
            customerSearch.toLowerCase().trim()
          )

      );

      const matchesChannel =

        filters.channel === "All" ||

        item.channel === filters.channel;

      return matchesSearch && matchesChannel;

    }
  );

  /* ==========================================
     COMPLAINT FILTERS
  ========================================== */

  const filteredComplaints = complaints.filter(
    (item) => {

      const matchesSearch = [

        item.id,
        item.customer,
        item.customerId,
        item.phone,
        item.category,
        item.subject,
        item.technician,
        item.source,
        item.followupId,
        item.relatedComplaintId

      ].some((value) =>

        String(value || "")
          .toLowerCase()
          .includes(
            ticketSearch.toLowerCase().trim()
          )

      );

      const matchesStatus =

        filters.status === "All" ||

        item.status === filters.status;

      const matchesSource =

        filters.source === "All" ||

        item.source === filters.source;

      const matchesDate =

        filters.date === "All" ||

        (
          filters.date === "Today" &&
          item.date === today
        ) ||

        (
          filters.date === "Resolved Today" &&
          item.resolvedDate === today
        );

      return (

        matchesSearch &&

        matchesStatus &&

        matchesSource &&

        matchesDate

      );

    }
  );

  /* ==========================================
     SOURCE BADGE
  ========================================== */

  function sourceBadge(source) {

    return (

      <span
        className={`cc-source-badge ${
          source === "Online"
            ? "online"
            : "offline"
        }`}
      >

        {source === "Online" ? (

          <Globe size={13} />

        ) : source === "Walk-in" ||
            source === "Offline" ? (

          <UserRound size={13} />

        ) : (

          <PhoneCall size={13} />

        )}

        {source}

      </span>

    );

  }

  /* ==========================================
     CUSTOMER IDENTIFICATION PANEL
  ========================================== */

  function renderCustomerSearch() {

    return (

      <section className="cc-panel">

        <h3>Customer Identification</h3>

        <p className="cc-description">

          Search online and offline customers.

        </p>

        <form
          className="cc-search-form"
          onSubmit={searchCustomer}
        >

          <input
            type="tel"
            inputMode="numeric"
            maxLength={10}
            aria-label="Mobile number"
            placeholder="Enter 10-digit mobile number"
            value={phone}
            onChange={(event) => {

              setPhone(
                event.target.value.replace(/\D/g, "")
              );

              setSearchedPhone("");

              setSearchMessage("");

            }}
          />

          <button
            type="submit"
            className="cc-primary-btn"
          >
            <Search size={18} />
            Search Customer
          </button>

          <button
            type="button"
            className="cc-cancel-btn"
            onClick={clearCustomerSearch}
          >
            <X size={16} />
            Clear
          </button>

        </form>

        {searchMessage && (

          <div className="cc-search-message">

            {searchMessage}

          </div>

        )}

        {foundCustomer && (

          <div className="cc-customer-result">

            <div className="cc-customer-avatar">
              <UserRound size={25} />
            </div>

            <div className="cc-customer-result-info">

              <h3>{foundCustomer.name}</h3>

              <p>
                Customer ID: {foundCustomer.id}
              </p>

              <p>
                Mobile: {foundCustomer.phone}
              </p>

              <p>
                Email: {foundCustomer.email || "—"}
              </p>

              <p>

                {foundCustomer.address},
                {" "}
                {foundCustomer.city}

              </p>

              {sourceBadge(foundCustomer.channel)}

            </div>

            <div className="cc-customer-actions">

              <button
                type="button"
                className="cc-secondary-btn"
                onClick={() =>
                  setViewCustomer(foundCustomer)
                }
              >
                <Eye size={16} />
                View Profile
              </button>

              <button
                type="button"
                className="cc-primary-btn"
                onClick={() =>
                  startComplaint(foundCustomer)
                }
              >
                <ClipboardPlus size={16} />
                New Complaint
              </button>

            </div>

          </div>

        )}

        {searchedPhone && !foundCustomer && (

          <button
            type="button"
            className="cc-primary-btn cc-register-link"
            onClick={() =>
              startComplaint(null, {
                phone: searchedPhone
              })
            }
          >
            <ClipboardPlus size={16} />
            Register New Customer & Complaint
          </button>

        )}

      </section>

    );

  }

  /* ==========================================
     COMPLAINT TABLE
  ========================================== */

  function renderComplaintTable(records) {

    return (

      <div className="cc-table-wrapper">

        <table className="cc-table">

          <thead>

            <tr>

              <th>Ticket ID</th>
              <th>Customer</th>
              <th>Source</th>
              <th>Service</th>
              <th>Priority</th>
              <th>Technician</th>
              <th>Status</th>
              <th>Action</th>

            </tr>

          </thead>

          <tbody>

            {records.length === 0 && (

              <tr>

                <td
                  colSpan={8}
                  className="cc-empty"
                >
                  No complaints found.
                </td>

              </tr>

            )}

            {records.map((item) => (

              <tr key={item.id}>

                <td className="cc-ticket-id">

                  {item.id}

                </td>

                <td>{item.customer}</td>

                <td>

                  {sourceBadge(item.source)}

                </td>

                <td>{item.category}</td>

                <td>{item.priority}</td>

                <td>

                  {item.technician || "Not Assigned"}

                </td>

                <td>

                  <span
                    className={`cc-status ${item.status
                      .toLowerCase()
                      .replaceAll(" ", "-")}`}
                  >

                    {item.status}

                  </span>

                </td>

                <td>

                  <button
                    type="button"
                    className="cc-view-btn"
                    onClick={() =>
                      setSelectedComplaint(item)
                    }
                  >
                    <Eye size={15} />
                    View
                  </button>

                </td>

              </tr>

            ))}

          </tbody>

        </table>

      </div>

    );

  }

  /* ==========================================
     DETAILS GRID
  ========================================== */

  function renderDetails(details) {

    return (

      <div className="cc-detail-grid">

        {details.map(([label, value]) => (

          <div key={label}>

            <label>{label}</label>

            <strong>

              {value === "" ||
                value === null ||
                value === undefined
                ? "—"
                : value}

            </strong>

          </div>

        ))}

      </div>

    );

  }

  /* ==========================================
     MAIN UI
  ========================================== */

  return (

    <div className="cc-layout">

      <CustomerCareSidebar

        activePage={activePage}

        setActivePage={changePage}

      />

      <main className="cc-content">

        {/* HEADER */}

        <header className="cc-header">

          <div>

            <span className="cc-breadcrumb">

              WorkSync / Customer Care / {activePage}

            </span>

            <h1>

              {activePage === "Dashboard"
                ? "Customer Care Dashboard"
                : activePage}

            </h1>

            <p>

              Unified online and offline customer support.

            </p>

          </div>

          <div className="cc-agent-profile">

            <div className="cc-agent-avatar">

              <Headset size={23} />

            </div>

            <div>

              <strong>Support Agent</strong>

              <small>Customer Care</small>

            </div>

          </div>

        </header>

        {/* BACK BUTTON */}

        {activePage !== "Dashboard" && (

          <div className="cc-back-bar">

            <button
              type="button"
              className="cc-back-btn"
              onClick={goBack}
            >

              <ArrowLeft size={18} />

              Back

            </button>

            <button
              type="button"
              className="cc-back-btn"
              onClick={() =>
                changePage("Dashboard")
              }
            >

              Dashboard

            </button>

          </div>

        )}

        {/* NOTIFICATION */}

        {notification && (

          <div
            className="cc-notification"
            role="status"
          >

            <span>{notification}</span>

            <button
              type="button"
              className="cc-notification-close"
              aria-label="Dismiss notification"
              onClick={() => setNotification("")}
            >
              <X size={18} />
            </button>

          </div>

        )}

        {/* =================================
            DASHBOARD
        ================================= */}

        {activePage === "Dashboard" && (

          <>

            <section className="cc-welcome">

              <div>

                <span>

                  CUSTOMER SUPPORT WORKSPACE

                </span>

                <h2>Every Customer Matters.</h2>

                <p>

                  Manage phone, walk-in and online
                  complaints from one unified
                  customer service platform.

                </p>

                <div className="cc-date">

                  <CalendarDays size={16} />

                  {new Date().toLocaleDateString(
                    "en-IN",
                    {
                      weekday: "long",
                      day: "numeric",
                      month: "long",
                      year: "numeric"
                    }
                  )}

                </div>

              </div>

              <Headset
                size={85}
                strokeWidth={1.2}
                className="cc-welcome-icon"
              />

            </section>

            {/* STATISTICS */}

            <div className="cc-stats-grid cc-expanded-stats">

              {statistics.map((item) => (

                <button
                  type="button"
                  className="cc-stat-card"
                  key={item.title}
                  onClick={() =>
                    changePage(
                      item.page,
                      item.options
                    )
                  }
                >

                  <div className="cc-stat-top">

                    <span>{item.title}</span>

                    <div
                      className={`cc-stat-icon ${item.color}`}
                    >

                      <item.icon size={23} />

                    </div>

                  </div>

                  <h2>{item.value}</h2>

                  <div className="cc-stat-bottom">

                    View Details

                    <ArrowRight size={14} />

                  </div>

                </button>

              ))}

            </div>

            {/* SUPPORT CHANNELS */}

            <div className="cc-channel-grid">

              <section className="cc-panel cc-channel-card">

                <Headset size={30} />

                <div>

                  <h3>Phone & Walk-in Support</h3>

                  <p>

                    Register complaints from new
                    and existing customers.

                  </p>

                </div>

                <button
                  type="button"
                  className="cc-primary-btn"
                  onClick={() => startComplaint()}
                >

                  <ClipboardPlus size={17} />

                  Register Complaint

                </button>

              </section>

              <section className="cc-panel cc-channel-card">

                <Globe size={30} />

                <div>

                  <h3>Online Support</h3>

                  <p>

                    Customer portal service requests.

                  </p>

                </div>

                <button
                  type="button"
                  className="cc-primary-btn"
                  onClick={() =>
                    changePage("Complaint Tracking", {
                      source: "Online"
                    })
                  }
                >

                  View Online Requests

                </button>

              </section>

            </div>

            {renderCustomerSearch()}

            {/* RECENT COMPLAINTS */}

            <section className="cc-panel">

              <div className="cc-panel-header">

                <div>

                  <h3>Recent Complaints</h3>

                  <p className="cc-description">

                    Phone, walk-in and online complaints.

                  </p>

                </div>

                <button
                  type="button"
                  className="cc-secondary-btn"
                  onClick={() =>
                    changePage("Complaint Tracking")
                  }
                >
                  View All
                  <ArrowRight size={16} />
                </button>

              </div>

              {renderComplaintTable(
                complaints.slice(0, 5)
              )}

            </section>

          </>

        )}

        {/* =================================
            NEW COMPLAINT

            DIRECT FULL FORM
        ================================= */}

        {activePage === "New Complaint" && (

          <CustomerCareComplaintForm

            key={registration.key}

            customers={customers}

            initialCustomer={registration.customer}

            initialPhone={registration.phone}

            context={registration.context}

            onClose={goBack}

            onSave={registerComplaint}

          />

        )}

        {/* =================================
            CUSTOMERS PAGE
        ================================= */}

        {activePage === "Customers" && (

          <>

            {renderCustomerSearch()}

            <section className="cc-panel">

              <div className="cc-panel-header">

                <div>

                  <h3>All Registered Customers</h3>

                  <p className="cc-description">

                    View online and offline customer profiles.

                  </p>

                </div>

                <button
                  type="button"
                  className="cc-primary-btn"
                  onClick={() => startComplaint()}
                >

                  <ClipboardPlus size={17} />

                  New Customer & Complaint

                </button>

              </div>

              <div className="cc-customer-filters">

                <input
                  placeholder="Search name, ID, email or mobile..."
                  aria-label="Search customers"
                  value={customerSearch}
                  onChange={(event) =>
                    setCustomerSearch(event.target.value)
                  }
                />

                <select
                  aria-label="Registration channel"
                  value={filters.channel}
                  onChange={(event) =>
                    setFilters({
                      ...filters,
                      channel: event.target.value
                    })
                  }
                >

                  <option value="All">
                    All Customers
                  </option>

                  <option value="Online">
                    Online Customers
                  </option>

                  <option value="Offline">
                    Offline Customers
                  </option>

                </select>

                <button
                  type="button"
                  className="cc-secondary-btn"
                  onClick={() => {

                    setCustomerSearch("");

                    setFilters({
                      ...filters,
                      channel: "All"
                    });

                  }}
                >

                  <RefreshCw size={15} />

                  Reset

                </button>

              </div>

              <p className="cc-description">

                Showing {filteredCustomers.length} of{" "}
                {customers.length} customers

              </p>

              <div className="cc-table-wrapper">

                <table className="cc-table">

                  <thead>

                    <tr>

                      <th>Customer ID</th>
                      <th>Name</th>
                      <th>Mobile</th>
                      <th>Email</th>
                      <th>Registration</th>
                      <th>City</th>
                      <th>Complaints</th>
                      <th>Action</th>

                    </tr>

                  </thead>

                  <tbody>

                    {filteredCustomers.length === 0 && (

                      <tr>

                        <td
                          colSpan={8}
                          className="cc-empty"
                        >
                          No customers found.
                        </td>

                      </tr>

                    )}

                    {filteredCustomers.map((item) => (

                      <tr key={item.id}>

                        <td className="cc-ticket-id">

                          {item.id}

                        </td>

                        <td>{item.name}</td>

                        <td>{item.phone}</td>

                        <td>{item.email || "—"}</td>

                        <td>

                          {sourceBadge(item.channel)}

                        </td>

                        <td>{item.city}</td>

                        <td>

                          {complaints.filter(
                            (job) =>
                              job.customerId === item.id
                          ).length}

                        </td>

                        <td>

                          <button
                            type="button"
                            className="cc-view-btn"
                            onClick={() =>
                              setViewCustomer(item)
                            }
                          >

                            <Eye size={15} />

                            View Profile

                          </button>

                        </td>

                      </tr>

                    ))}

                  </tbody>

                </table>

              </div>

            </section>

          </>

        )}

        {/* =================================
            COMPLAINT TRACKING
        ================================= */}

        {activePage === "Complaint Tracking" && (

          <section className="cc-panel">

            <div className="cc-panel-header">

              <div>

                <h3>Unified Complaint Tracking</h3>

                <p className="cc-description">

                  Track complaints from all customer channels.

                </p>

              </div>

              <button
                type="button"
                className="cc-primary-btn"
                onClick={() => startComplaint()}
              >

                <ClipboardPlus size={17} />

                New Complaint

              </button>

            </div>

            <div className="cc-all-filters">

              <input
                placeholder="Search ticket, customer, mobile..."
                aria-label="Search complaints"
                value={ticketSearch}
                onChange={(event) =>
                  setTicketSearch(event.target.value)
                }
              />

              <select
                aria-label="Complaint source"
                value={filters.source}
                onChange={(event) =>
                  setFilters({
                    ...filters,
                    source: event.target.value
                  })
                }
              >

                <option value="All">
                  All Sources
                </option>

                <option value="Phone">
                  Phone Complaints
                </option>

                <option value="Walk-in">
                  Walk-in Complaints
                </option>

                <option value="Online">
                  Online Complaints
                </option>

              </select>

              <select
                aria-label="Complaint status"
                value={filters.status}
                onChange={(event) =>
                  setFilters({
                    ...filters,
                    status: event.target.value
                  })
                }
              >

                {complaintStatuses.map((status) => (

                  <option
                    key={status}
                    value={status}
                  >

                    {status === "All"
                      ? "All Status"
                      : status}

                  </option>

                ))}

              </select>

              <select
                aria-label="Date filter"
                value={filters.date}
                onChange={(event) =>
                  setFilters({
                    ...filters,
                    date: event.target.value
                  })
                }
              >

                <option value="All">
                  All Dates
                </option>

                <option value="Today">
                  Registered Today
                </option>

                <option value="Resolved Today">
                  Resolved Today
                </option>

              </select>

              <button
                type="button"
                className="cc-secondary-btn"
                onClick={() => {

                  setTicketSearch("");

                  setFilters({
                    ...defaultFilters
                  });

                }}
              >

                <RefreshCw size={15} />

                Reset

              </button>

            </div>

            <p className="cc-description">

              Showing {filteredComplaints.length} of{" "}
              {complaints.length} complaints

            </p>

            {renderComplaintTable(filteredComplaints)}

          </section>

        )}

        {/* =================================
            FOLLOW-UPS MODULE
        ================================= */}

        {activePage === "Follow-ups" && (

          <CustomerFollowups

            customers={customers}

            complaints={complaints}

            followups={followups}

            setFollowups={setFollowups}

            Modal={SafeModal}

            filters={followupFilters}

            setFilters={setFollowupFilters}

            onNewComplaint={startComplaint}

            onOpenComplaint={() =>
              startComplaint()
            }

          />

        )}

        {/* =================================
            REMAINING MODULES
        ================================= */}

        {[
          "My Performance",
          "My Attendance",
          "My Profile"
        ].includes(activePage) && (

          <section className="cc-panel cc-placeholder">

            <Headset size={50} />

            <h2>{activePage}</h2>

            <p>

              This module is under development.

            </p>

            <div className="cc-placeholder-actions">

              <button
                type="button"
                className="cc-cancel-btn"
                onClick={goBack}
              >
                <ArrowLeft size={17} />
                Back
              </button>

              <button
                type="button"
                className="cc-primary-btn"
                onClick={() =>
                  changePage("Dashboard")
                }
              >

                Back to Dashboard

              </button>

            </div>

          </section>

        )}

        <footer className="cc-footer">

          WorkSync Enterprise | Customer Care | Demo Data

        </footer>

      </main>

      {/* =================================
          CUSTOMER PROFILE MODAL
      ================================= */}

      {viewCustomer && !selectedComplaint && (

        <SafeModal
          key="customer-profile"
          title="Customer Profile"
          subtitle={viewCustomer.id}
          wide={true}
          onClose={() => setViewCustomer(null)}
          footer={

            <button
              type="button"
              className="cc-primary-btn"
              onClick={() =>
                startComplaint(viewCustomer)
              }
            >

              <ClipboardPlus size={16} />

              Register Complaint

            </button>

          }
        >

          <div className="cc-profile-summary">

            <div className="cc-customer-avatar">

              <UserRound size={28} />

            </div>

            <div>

              <h2>{viewCustomer.name}</h2>

              {sourceBadge(viewCustomer.channel)}

            </div>

          </div>

          {renderDetails([

            ["Customer ID", viewCustomer.id],

            ["Mobile Number", viewCustomer.phone],

            ["Alternate Mobile", viewCustomer.alternatePhone],

            ["Email", viewCustomer.email],

            ["Registration Channel", viewCustomer.channel],

            ["Registered Date", viewCustomer.registeredDate],

            ["City", viewCustomer.city],

            ["Address", viewCustomer.address],

            ["Pincode", viewCustomer.pincode],

            ["Landmark", viewCustomer.landmark],

            [

              "Total Complaints",

              complaints.filter(
                (item) =>
                  item.customerId === viewCustomer.id
              ).length

            ],

            [

              "Total Follow-ups",

              followups.filter(
                (item) =>
                  item.customerId === viewCustomer.id
              ).length

            ]

          ])}

          <h3 className="cc-history-title">

            Customer Complaint History

          </h3>

          {renderComplaintTable(

            complaints.filter(
              (item) =>
                item.customerId === viewCustomer.id
            )

          )}

          <h3 className="cc-history-title">

            Customer Follow-up History

          </h3>

          <div className="cc-table-wrapper">

            <table className="cc-table">

              <thead>

                <tr>

                  <th>Follow-up ID</th>
                  <th>Reason</th>
                  <th>Scheduled Time</th>
                  <th>Status</th>
                  <th>Outcome</th>

                </tr>

              </thead>

              <tbody>

                {followups.filter(
                  (item) =>
                    item.customerId === viewCustomer.id
                ).length === 0 && (

                  <tr>

                    <td
                      colSpan={5}
                      className="cc-empty"
                    >

                      No follow-up history found.

                    </td>

                  </tr>

                )}

                {followups
                  .filter(
                    (item) =>
                      item.customerId === viewCustomer.id
                  )
                  .map((item) => (

                    <tr key={item.id}>

                      <td className="cc-ticket-id">

                        {item.id}

                      </td>

                      <td>{item.reason}</td>

                      <td>

                        {new Date(item.dueAt)
                          .toLocaleString("en-IN")}

                      </td>

                      <td>

                        {item.status === "Completed"

                          ? "Completed"

                          : new Date(item.dueAt).getTime()
                            <= Date.now()

                            ? "Missed"

                            : "Pending"}

                      </td>

                      <td>{item.outcome || "—"}</td>

                    </tr>

                  ))}

              </tbody>

            </table>

          </div>

          <div className="cc-readonly">

            <ShieldCheck size={20} />

            Customer record displayed for support purposes.

          </div>

        </SafeModal>

      )}

      {/* =================================
          COMPLAINT DETAILS MODAL
      ================================= */}

      {selectedComplaint && (

        <SafeModal
          key="complaint-details"
          title="Complaint Details"
          subtitle={selectedComplaint.id}
          wide={true}
          onClose={() =>
            setSelectedComplaint(null)
          }
          footer={

            viewCustomer && (

              <button
                type="button"
                className="cc-secondary-btn"
                onClick={() =>
                  setSelectedComplaint(null)
                }
              >

                <ArrowLeft size={16} />

                Back to Customer Profile

              </button>

            )

          }
        >

          {renderDetails([

            ["Ticket ID", selectedComplaint.id],

            ["Customer Name", selectedComplaint.customer],

            ["Customer ID", selectedComplaint.customerId],

            ["Mobile Number", selectedComplaint.phone],

            ["Alternate Mobile", selectedComplaint.alternatePhone],

            ["Email Address", selectedComplaint.email],

            ["Complaint Source", selectedComplaint.source],

            ["Service Category", selectedComplaint.category],

            ["Priority", selectedComplaint.priority],

            ["Registered Date", selectedComplaint.date],

            ["Service Address", selectedComplaint.address],

            ["City", selectedComplaint.city],

            ["Pincode", selectedComplaint.pincode],

            ["Landmark", selectedComplaint.landmark],

            [

              "Preferred Service Date",

              selectedComplaint.serviceDate ||
                "Not Scheduled"

            ],

            [

              "Preferred Service Time",

              selectedComplaint.serviceTime ||
                "Not Specified"

            ],

            [

              "Technician",

              selectedComplaint.technician ||
                "Not Assigned"

            ],

            [

              "Assignment Method",

              selectedComplaint.assignmentMethod === "later"

                ? "Pending Dispatcher Assignment"

                : selectedComplaint.assignmentMethod ||
                  "Pending"

            ],

            ["Current Status", selectedComplaint.status],

            [

              "Related Follow-up",

              selectedComplaint.followupId || "—"

            ],

            [

              "Previous Complaint",

              selectedComplaint.relatedComplaintId || "—"

            ]

          ])}

          <div className="cc-complaint-description">

            <h3>{selectedComplaint.subject}</h3>

            <p>{selectedComplaint.description}</p>

          </div>

          <div className="cc-readonly">

            <ShieldCheck size={20} />

            Original complaint record is read-only.

          </div>

        </SafeModal>

      )}

    </div>

  );

}

export default CustomerCareDashboard;