import { useState, useEffect, useRef } from "react";

import DispatcherSidebar from "../components/DispatcherSidebar";

import {
  ClipboardList,
  Clock,
  UserCheck,
  Users,
  Activity,
  CircleCheck,
  CalendarDays,
  MapPin,
  ArrowRight,
  ArrowLeft,
  Eye,
  X,
  RefreshCw,
  ShieldCheck,
  Monitor,
  Wrench,
  Search,
  History
} from "lucide-react";

/* ==========================================
   COMMON FUNCTIONS
========================================== */

function getLocalDate(offset = 0) {

  const date = new Date();

  date.setDate(date.getDate() + offset);

  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0")
  ].join("-");

}

function formatDate(value) {

  if (!value) return "Not Scheduled";

  return new Date(
    `${value}T00:00:00`
  ).toLocaleDateString("en-IN");

}

const activeStatuses = [
  "Assigned",
  "Accepted",
  "On the Way",
  "Arrived",
  "In Progress"
];

const completedStatuses = [
  "Resolved",
  "Closed"
];


const maxWorkload = 5;

/* ==========================================
   DEMO TECHNICIAN DATA
========================================== */

const initialTechnicians = [];

/* ==========================================
   DEMO SERVICE JOBS
========================================== */

const initialJobs = [];

/* ==========================================
   CATEGORY TO TECHNICIAN SKILL MAPPING

   Supports Admin and Customer Care categories.
========================================== */

function requiredSkill(category) {

  const skillMap = {
    "Network": "Network",
    "Network Failure": "Network",
    "Internet Connectivity": "Network",
    "Router Installation": "Network",
    "Hardware": "Hardware",
    "Hardware Issue": "Hardware",
    "Software": "Software",
    "Software Issue": "Software",
    "Electrical": "Electrical",
    "Electrical Issue": "Electrical",
    "CCTV Service": "CCTV"
  };

  return skillMap[category] || "";

}

/* ==========================================
   SAFE MODAL

   Prevents background button interaction.
========================================== */

function DispatcherModal({
  title,
  subtitle,
  children,
  footer,
  onClose
}) {

  const dialogRef = useRef(null);

  useEffect(() => {

    const dialog = dialogRef.current;

    if (!dialog) return;

    const oldOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    if (!dialog.open) {
      dialog.showModal();
    }

    return () => {

      if (dialog.open) {
        dialog.close();
      }

      document.body.style.overflow = oldOverflow;

    };

  }, []);

  return (

    <dialog
      ref={dialogRef}
      className="dp-modal"
      aria-label={title}
      onCancel={(event) => {

        event.preventDefault();

        onClose();

      }}
    >

      <div className="dp-modal-header">

        <div>

          <h2>{title}</h2>

          <p>{subtitle}</p>

        </div>

        <button
          type="button"
          className="dp-close-btn"
          aria-label="Close popup"
          onClick={onClose}
        >

          <X size={21} />

        </button>

      </div>

      <div className="dp-modal-body">

        {children}

      </div>

      <div className="dp-modal-footer">

        <button
          type="button"
          className="dp-secondary-btn"
          onClick={onClose}
        >

          Cancel

        </button>

        {footer}

      </div>

    </dialog>

  );

}

/* ==========================================
   MAIN DISPATCHER DASHBOARD
========================================== */

function DispatcherDashboard() {

  const [activePage, setActivePage] =
    useState("Dashboard");

  const [jobs, setJobs] =
    useState(initialJobs);

  const [technicians] =
    useState(initialTechnicians);

  const [search, setSearch] =
    useState("");


  const [sourceFilter, setSourceFilter] =
    useState("All");

  const [scheduleDate, setScheduleDate] =
    useState("");

  const [availabilityFilter, setAvailabilityFilter] =
    useState("All");

  const [modal, setModal] =
    useState(null);

  const [selectedTechnician, setSelectedTechnician] =
    useState("");

  const [assignmentReason, setAssignmentReason] =
    useState("");

  const [notification, setNotification] =
    useState("");

  const [error, setError] =
    useState("");

  const [pageHistory, setPageHistory] =
    useState([]);

  /* ==========================================
     PAGE NAVIGATION
  ========================================== */

  function changePage(page, options = {}) {

    if (page !== activePage) {

      setPageHistory((previous) => [

        ...previous,

        {
          page: activePage,
          search,
          sourceFilter,
          scheduleDate,
          availabilityFilter
        }

      ]);

    }

    setActivePage(page);

    setSearch("");


    setSourceFilter("All");

    setScheduleDate("");

    setAvailabilityFilter(
      options.availability || "All"
    );

    setNotification("");

    setModal(null);

  }

  function goBack() {

    setModal(null);

    setNotification("");

    if (!pageHistory.length) {

      changePage("Dashboard");

      return;

    }

    const previous =
      pageHistory[pageHistory.length - 1];

    setActivePage(previous.page);

    setSearch(previous.search);


    setSourceFilter(previous.sourceFilter);

    setScheduleDate(previous.scheduleDate);

    setAvailabilityFilter(
      previous.availabilityFilter
    );

    setPageHistory((items) =>
      items.slice(0, -1)
    );

  }

  /* ==========================================
     TECHNICIAN WORKLOAD
  ========================================== */

  function getWorkload(technicianId) {

    return jobs.filter(

      (job) =>
        job.technicianId === technicianId &&
        activeStatuses.includes(job.status)

    ).length;

  }

  function getAvailability(technician) {

    if (!technician.onDuty) {
      return "Offline";
    }

    if (getWorkload(technician.id) >= maxWorkload) {
      return "At Capacity";
    }

    return "Available";

  }

  /* ==========================================
     AUTOMATIC TECHNICIAN RECOMMENDATION

     1. Required skill
     2. Same service city
     3. Available capacity
     4. Same area preferred
     5. Lowest workload preferred
  ========================================== */

  function getEligibleTechnicians(job) {

    const skill = requiredSkill(job.category);

    if (!skill) return [];

    return technicians

      .filter((technician) =>

        technician.skills.includes(skill) &&

        technician.city.toLowerCase().trim() ===
          job.city.toLowerCase().trim() &&

        getAvailability(technician) === "Available" &&

        technician.id !== job.technicianId

      )

      .sort((a, b) => {

        const aSameArea = job.address
          .toLowerCase()
          .includes(a.area.toLowerCase());

        const bSameArea = job.address
          .toLowerCase()
          .includes(b.area.toLowerCase());

        return (

          Number(bSameArea) - Number(aSameArea) ||

          getWorkload(a.id) - getWorkload(b.id)

        );

      });

  }

  /* ==========================================
     JOB COUNTERS
  ========================================== */

  const queuedJobs = jobs

    .filter(
      (job) => job.status === "Unassigned"
    );

  const activeJobs = jobs.filter(

    (job) => activeStatuses.includes(job.status)

  );

  const completedJobs = jobs.filter(

    (job) => completedStatuses.includes(job.status)

  );

  const availableTechnicians = technicians.filter(

    (item) => getAvailability(item) === "Available"

  );


  const statistics = [

    {
      title: "Total Jobs",
      value: jobs.length,
      icon: ClipboardList,
      color: "blue",
      page: "Job Assignment",
      options: { allJobs: true }
    },

    {
      title: "Unassigned Jobs",
      value: queuedJobs.length,
      icon: Clock,
      color: "orange",
      page: "Job Queue"
    },

    {
      title: "Active Jobs",
      value: activeJobs.length,
      icon: Activity,
      color: "purple",
      page: "Active Jobs"
    },

    {
      title: "Completed Jobs",
      value: completedJobs.length,
      icon: CircleCheck,
      color: "green",
      page: "Completed Jobs"
    },

    {
      title: "Available Technicians",
      value: availableTechnicians.length,
      icon: Users,
      color: "cyan",
      page: "Technician Availability",
      options: {
        availability: "Available"
      }
    },


  ];

  /* ==========================================
     SELECTED JOB
  ========================================== */

  const selectedJob = jobs.find(

    (job) => job.id === modal?.jobId

  );

  const eligibleTechnicians = selectedJob

    ? getEligibleTechnicians(selectedJob)

    : [];

  /* ==========================================
     OPEN DETAILS
  ========================================== */

  function openDetails(job) {

    setError("");

    setModal({
      type: "view",
      jobId: job.id
    });

  }

  function openAssignment(job, returnToView = false) {

    setError("");

    setSelectedTechnician(
      getEligibleTechnicians(job)[0]?.id || ""
    );

    setAssignmentReason("");

    setModal({
      type: "assign",
      jobId: job.id,
      returnToView
    });

  }

  function closeModal() {

    if (modal?.returnToView) {

      setModal({
        type: "view",
        jobId: modal.jobId
      });

    } else {

      setModal(null);

    }

    setError("");

  }

  /* ==========================================
     SAVE TECHNICIAN ASSIGNMENT
  ========================================== */

  function assignTechnician(event) {

    event.preventDefault();

    if (!selectedJob) return;

    const isReassignment =
      selectedJob.status === "Assigned";

    if (
      !["Unassigned", "Assigned"].includes(
        selectedJob.status
      )
    ) {

      setError(
        "This job cannot be reassigned at its current stage."
      );

      return;

    }

    const technician = getEligibleTechnicians(
      selectedJob
    ).find(

      (item) => item.id === selectedTechnician

    );

    if (!technician) {

      setError(
        "Select an eligible available technician."
      );

      return;

    }

    if (
      isReassignment &&
      !assignmentReason.trim()
    ) {

      setError(
        "Reassignment reason is mandatory."
      );

      return;

    }

    const assignmentEntry = {

      id: crypto.randomUUID(),

      action: isReassignment
        ? "Technician Reassigned"
        : "Technician Assigned",

      previousTechnician:
        selectedJob.technician || "Not Assigned",

      newTechnician: technician.name,

      reason: assignmentReason.trim() ||
        "Manual dispatcher assignment",

      performedBy: "Demo Dispatcher",

      timestamp: new Date().toISOString()

    };

    setJobs((previous) =>

      previous.map((job) =>

        job.id === selectedJob.id

          ? {

              ...job,

              technicianId: technician.id,

              technician: technician.name,

              status: "Assigned",

              assignmentMethod: "Manual",

              assignedAt: assignmentEntry.timestamp,

              history: [
                ...(job.history || []),
                assignmentEntry
              ]

            }

          : job

      )

    );

    setNotification(

      `${selectedJob.id} ${
        isReassignment ? "reassigned" : "assigned"
      } to ${technician.name} successfully.`

    );

    setModal(null);

    setError("");

  }

  /* ==========================================
     JOB FILTERS
  ========================================== */

  function filterJobs(records) {

    return records.filter((job) => {

      const matchesSearch = [

        job.id,
        job.customer,
        job.phone,
        job.category,
        job.subject,
        job.technician,
        job.city

      ].some((value) =>

        String(value || "")
          .toLowerCase()
          .includes(search.toLowerCase().trim())

      );


      const matchesSource =

        sourceFilter === "All" ||

        job.source === sourceFilter;

      return (
        matchesSearch &&
        matchesSource
      );

    });

  }

  function resetFilters() {

    setSearch("");


    setSourceFilter("All");

    setScheduleDate("");

    setAvailabilityFilter("All");

  }

  /* ==========================================
     STATUS BADGE
  ========================================== */

  function statusBadge(status) {

    return (

      <span
        className={`dp-status dp-${status
          .toLowerCase()
          .replaceAll(" ", "-")}`}
      >

        {status}

      </span>

    );

  }

  /* ==========================================
     COMMON JOB TABLE
  ========================================== */

  function renderJobTable(records) {

    return (

      <div className="dp-table-wrapper">

        <table className="dp-table">

          <thead>

            <tr>

              <th>Ticket ID</th>
              <th>Customer</th>
              <th>Service</th>
              <th>Source</th>
              <th>Location</th>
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
                  className="dp-empty"
                >

                  No jobs found.

                </td>

              </tr>

            )}

            {records.map((job) => (

              <tr key={job.id}>

                <td className="dp-ticket-id">
                  {job.id}
                </td>

                <td>
                  <strong>{job.customer}</strong>
                  <small>{job.phone}</small>
                </td>

                <td>
                  <strong>{job.category}</strong>
                  <small>{job.subject}</small>
                </td>

                <td>{job.source}</td>


                <td>
                  {job.address}
                  <small>{job.city}</small>
                </td>

                <td>

                  {job.technician || "Not Assigned"}

                </td>

                <td>

                  {statusBadge(job.status)}

                </td>

                <td>

                  <div className="dp-row-actions">

                    <button
                      type="button"
                      className="dp-view-btn"
                      onClick={() => openDetails(job)}
                    >

                      <Eye size={15} />

                      View

                    </button>

                    {job.status === "Unassigned" && (

                      <button
                        type="button"
                        className="dp-primary-btn"
                        onClick={() => openAssignment(job)}
                      >

                        <UserCheck size={15} />

                        Assign

                      </button>

                    )}

                    {job.status === "Assigned" && (

                      <button
                        type="button"
                        className="dp-secondary-btn"
                        onClick={() => openAssignment(job)}
                      >

                        <RefreshCw size={15} />

                        Reassign

                      </button>

                    )}

                  </div>

                </td>

              </tr>

            ))}

          </tbody>

        </table>

      </div>

    );

  }

  /* ==========================================
     COMMON JOB PAGE
  ========================================== */

  function renderJobPage(title, description, records) {

    const filtered = filterJobs(records);

    return (

      <section className="dp-panel">

        <div className="dp-panel-header">

          <div>

            <h3>{title}</h3>

            <p>{description}</p>

          </div>

          <span className="dp-record-count">

            {filtered.length} Records

          </span>

        </div>

        <div className="dp-filters">

          <div className="dp-search-box">

            <Search size={17} />

            <input
              aria-label="Search jobs"
              placeholder="Search ticket, customer, service..."
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
            />

          </div>


          <select
            aria-label="Complaint source"
            value={sourceFilter}
            onChange={(event) =>
              setSourceFilter(event.target.value)
            }
          >

            <option value="All">All Sources</option>

            <option>Phone</option>
            <option>Walk-in</option>
            <option>Online</option>

          </select>

          <button
            type="button"
            className="dp-secondary-btn"
            onClick={resetFilters}
          >

            <RefreshCw size={15} />

            Reset

          </button>

        </div>

        {renderJobTable(filtered)}

      </section>

    );

  }

  /* ==========================================
     DETAILS GRID
  ========================================== */

  function renderDetails(details) {

    return (

      <div className="dp-detail-grid">

        {details.map(([label, value]) => (

          <div key={label}>

            <label>{label}</label>

            <strong>{value ?? "—"}</strong>

          </div>

        ))}

      </div>

    );

  }

  /* ==========================================
     MAIN UI
  ========================================== */

  return (

    <div className="dp-layout">

      <DispatcherSidebar
        activePage={activePage}
        setActivePage={changePage}
      />

      <main className="dp-content">

        {/* PAGE HEADER */}

        <header className="dp-header">

          <div>

            <span className="dp-breadcrumb">

              WorkSync / Dispatcher / {activePage}

            </span>

            <h1>

              {activePage === "Dashboard"
                ? "Dispatcher Dashboard"
                : activePage}

            </h1>

            <p>
              Centralized field service coordination.
            </p>

          </div>

          <div className="dp-agent">

            <div className="dp-agent-icon">

              <Monitor size={23} />

            </div>

            <div>

              <strong>Dispatcher</strong>

              <small>Operations Team</small>

            </div>

          </div>

        </header>

        {/* BACK BUTTON */}

        {activePage !== "Dashboard" && (

          <div className="dp-back-bar">

            <button
              type="button"
              className="dp-back-btn"
              onClick={goBack}
            >

              <ArrowLeft size={17} />

              Back

            </button>

            <button
              type="button"
              className="dp-back-btn"
              onClick={() => changePage("Dashboard")}
            >

              Dashboard

            </button>

          </div>

        )}

        {notification && (

          <div className="dp-notification" role="status">

            <CircleCheck size={20} />

            <span>{notification}</span>

            <button
              type="button"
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

            <section className="dp-welcome">

              <div>

                <span>
                  FIELD SERVICE OPERATIONS
                </span>

                <h2>

                  Right Technician. Right Job.

                </h2>

                <p>

                  Coordinate customer complaints,
                  technician availability and service
                  assignments from one workspace.

                </p>

                <div className="dp-welcome-date">

                  <CalendarDays size={17} />

                  {new Date().toLocaleDateString("en-IN", {
                    weekday: "long",
                    day: "numeric",
                    month: "long",
                    year: "numeric"
                  })}

                </div>

              </div>

              <Monitor
                className="dp-welcome-icon"
                size={90}
                strokeWidth={1.2}
              />

            </section>

            {/* STATISTICS */}

            <div className="dp-stats-grid">

              {statistics.map((item) => (

                <button
                  type="button"
                  className="dp-stat-card"
                  key={item.title}
                  onClick={() =>
                    changePage(item.page, item.options)
                  }
                >

                  <div className="dp-stat-top">

                    <span>{item.title}</span>

                    <div
                      className={`dp-stat-icon ${item.color}`}
                    >

                      <item.icon size={23} />

                    </div>

                  </div>

                  <h2>{item.value}</h2>

                  <div className="dp-stat-bottom">

                    View Details

                    <ArrowRight size={15} />

                  </div>

                </button>

              ))}

            </div>

            {/* QUICK ACTIONS */}

            <div className="dp-quick-grid">

              <section className="dp-panel dp-quick-card">

                <ClipboardList size={31} />

                <div>

                  <h3>Waiting Job Queue</h3>

                  <p>
                    Assign pending customer complaints.
                  </p>

                </div>

                <button
                  type="button"
                  className="dp-primary-btn"
                  onClick={() => changePage("Job Queue")}
                >

                  Open Queue

                </button>

              </section>

              <section className="dp-panel dp-quick-card">

                <Users size={31} />

                <div>

                  <h3>Workforce Availability</h3>

                  <p>
                    Check technician skills and workload.
                  </p>

                </div>

                <button
                  type="button"
                  className="dp-primary-btn"
                  onClick={() =>
                    changePage("Technician Availability")
                  }
                >

                  View Technicians

                </button>

              </section>

            </div>

            {/* JOB QUEUE */}

            <section className="dp-panel">

              <div className="dp-panel-header">

                <div>

                  <h3>Unassigned Job Queue</h3>

                  <p>

                    Complaints awaiting technician assignment.

                  </p>

                </div>

                <button
                  type="button"
                  className="dp-secondary-btn"
                  onClick={() => changePage("Job Queue")}
                >

                  View All

                  <ArrowRight size={16} />

                </button>

              </div>

              {renderJobTable(queuedJobs.slice(0, 5))}

            </section>

            {/* ACTIVE OPERATIONS */}

            <section className="dp-panel">

              <div className="dp-panel-header">

                <div>

                  <h3>Active Service Operations</h3>

                  <p>
                    Currently assigned and ongoing jobs.
                  </p>

                </div>

                <button
                  type="button"
                  className="dp-secondary-btn"
                  onClick={() =>
                    changePage("Active Jobs")
                  }
                >

                  View All

                  <ArrowRight size={16} />

                </button>

              </div>

              {renderJobTable(activeJobs.slice(0, 5))}

            </section>

          </>

        )}

        {/* =================================
            JOB QUEUE
        ================================= */}

        {activePage === "Job Queue" &&

          renderJobPage(

            "Unassigned Job Queue",

            "Assign phone, walk-in and online service requests.",

            queuedJobs

          )

        }

        {/* =================================
            JOB ASSIGNMENT
        ================================= */}

        {activePage === "Job Assignment" &&

          renderJobPage(

            "Job Assignment Console",

            "View all jobs and assign or reassign eligible technicians.",

            jobs

          )

        }

        {/* =================================
            ACTIVE JOBS
        ================================= */}

        {activePage === "Active Jobs" &&

          renderJobPage(

            "Active Service Jobs",

            "Monitor assigned, accepted and ongoing service jobs.",

            activeJobs

          )

        }

        {/* =================================
            COMPLETED JOBS
        ================================= */}

        {activePage === "Completed Jobs" &&

          renderJobPage(

            "Completed Service Jobs",

            "Read-only history of resolved and closed complaints.",

            completedJobs

          )

        }

        {/* =================================
            TECHNICIAN AVAILABILITY
        ================================= */}

        {activePage === "Technician Availability" && (

          <section className="dp-panel">

            <div className="dp-panel-header">

              <div>

                <h3>Technician Availability</h3>

                <p>

                  Availability is based on duty
                  status and active job capacity.

                </p>

              </div>

              <span className="dp-record-count">

                {availableTechnicians.length} Available

              </span>

            </div>

            <div className="dp-technician-filter">

              <input
                aria-label="Search technicians"
                placeholder="Search employee, skill, city..."
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
              />

              <select
                aria-label="Availability"
                value={availabilityFilter}
                onChange={(event) =>
                  setAvailabilityFilter(event.target.value)
                }
              >

                <option value="All">All Technicians</option>
                <option>Available</option>
                <option>At Capacity</option>
                <option>Offline</option>

              </select>

              <button
                type="button"
                className="dp-secondary-btn"
                onClick={resetFilters}
              >

                <RefreshCw size={15} />

                Reset

              </button>

            </div>

            <div className="dp-technician-grid">

              {technicians.filter((item) => {

                const matchesSearch = [

                  item.id,
                  item.name,
                  item.skills.join(" "),
                  item.city,
                  item.area

                ].some((value) =>

                  value.toLowerCase().includes(
                    search.toLowerCase().trim()
                  )

                );

                return (

                  matchesSearch &&

                  (
                    availabilityFilter === "All" ||
                    getAvailability(item) === availabilityFilter
                  )

                );

              }).map((technician) => {

                const workload = getWorkload(
                  technician.id
                );

                return (

                  <article
                    className="dp-technician-card"
                    key={technician.id}
                  >

                    <div className="dp-technician-top">

                      <div className="dp-technician-avatar">

                        {technician.name.charAt(0)}

                      </div>

                      <div>

                        <h3>{technician.name}</h3>

                        <small>{technician.id}</small>

                      </div>

                    </div>

                    {statusBadge(
                      getAvailability(technician)
                    )}

                    <div className="dp-technician-info">

                      <p>

                        <Wrench size={15} />

                        {technician.skills.join(", ")}

                      </p>

                      <p>

                        <MapPin size={15} />

                        {technician.area}, {technician.city}

                      </p>

                    </div>

                    <div className="dp-workload-label">

                      <span>Active Workload</span>

                      <strong>
                        {workload}/{maxWorkload}
                      </strong>

                    </div>

                    <div className="dp-workload-bar">

                      <div
                        style={{
                          width: `${
                            Math.min(
                              workload / maxWorkload,
                              1
                            ) * 100
                          }%`
                        }}
                      />

                    </div>

                    <p className="dp-technician-note">

                      Remaining capacity:{" "}

                      {technician.onDuty
                        ? Math.max(maxWorkload - workload, 0)
                        : 0}

                    </p>

                  </article>

                );

              })}

            </div>

          </section>

        )}

        {/* =================================
            SERVICE SCHEDULE
        ================================= */}

        {activePage === "Service Schedule" && (

          <section className="dp-panel">

            <div className="dp-panel-header">

              <div>

                <h3>Service Appointment Schedule</h3>

                <p>
                  View preferred customer service dates
                  and time slots.
                </p>

              </div>

              <button
                type="button"
                className="dp-secondary-btn"
                onClick={() =>
                  setScheduleDate(getLocalDate())
                }
              >

                <CalendarDays size={16} />

                Today

              </button>

            </div>

            <div className="dp-schedule-filter">

              <label>

                Select Service Date

                <input
                  type="date"
                  value={scheduleDate}
                  onChange={(event) =>
                    setScheduleDate(event.target.value)
                  }
                />

              </label>

              <button
                type="button"
                className="dp-secondary-btn"
                onClick={() => setScheduleDate("")}
              >

                All Dates

              </button>

            </div>

            <div className="dp-table-wrapper">

              <table className="dp-table">

                <thead>

                  <tr>

                    <th>Service Date</th>
                    <th>Time Slot</th>
                    <th>Ticket ID</th>
                    <th>Customer</th>
                    <th>Technician</th>
                    <th>Status</th>
                    <th>Action</th>

                  </tr>

                </thead>

                <tbody>

                  {jobs.filter(

                    (job) =>
                      !scheduleDate ||
                      job.serviceDate === scheduleDate

                  ).length === 0 && (

                    <tr>

                      <td colSpan={7} className="dp-empty">

                        No appointments for this date.

                      </td>

                    </tr>

                  )}

                  {jobs

                    .filter(
                      (job) =>
                        !scheduleDate ||
                        job.serviceDate === scheduleDate
                    )

                    .sort(
                      (a, b) =>
                        (a.serviceDate || "9999")
                          .localeCompare(
                            b.serviceDate || "9999"
                          )
                    )

                    .map((job) => (

                      <tr key={job.id}>

                        <td>{formatDate(job.serviceDate)}</td>

                        <td>{job.serviceTime || "—"}</td>

                        <td className="dp-ticket-id">
                          {job.id}
                        </td>

                        <td>{job.customer}</td>

                        <td>
                          {job.technician || "Not Assigned"}
                        </td>

                        <td>{statusBadge(job.status)}</td>

                        <td>

                          <button
                            type="button"
                            className="dp-view-btn"
                            onClick={() => openDetails(job)}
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

          </section>

        )}

        {/* =================================
            LIVE TRACKING - BACKEND STAGE
        ================================= */}

        {activePage === "Live Tracking" && (

          <>

            <section className="dp-panel dp-placeholder">

              <MapPin size={52} />

              <h2>Live Technician Tracking</h2>

              <p>

                Technician GPS location and live
                travel updates will be available
                after backend integration.

              </p>

              <div className="dp-info">

                <ShieldCheck size={20} />

                Location tracking will be restricted
                to authorized active service journeys.

              </div>

            </section>

            {renderJobPage(

              "Active Technician Jobs",

              "Current demo job status. GPS location is not connected.",

              activeJobs

            )}

          </>

        )}

        {/* =================================
            INDIVIDUAL EMPLOYEE MODULES
        ================================= */}

        {[
          "My Performance",
          "My Attendance",
          "My Profile"
        ].includes(activePage) && (

          <section className="dp-panel dp-placeholder">

            <ShieldCheck size={52} />

            <h2>{activePage}</h2>

            <p>

              This module will be connected to the
              authenticated employee ID during
              backend integration.

            </p>

            <button
              type="button"
              className="dp-primary-btn"
              onClick={goBack}
            >

              <ArrowLeft size={17} />

              Back

            </button>

          </section>

        )}

        <footer className="dp-footer">

          WorkSync Enterprise | Dispatcher Operations

        </footer>

      </main>

      {/* =================================
          JOB DETAILS POPUP
      ================================= */}

      {modal?.type === "view" && selectedJob && (

        <DispatcherModal
          key="job-view"
          title="Service Job Details"
          subtitle={selectedJob.id}
          onClose={closeModal}
          footer={

            ["Unassigned", "Assigned"].includes(
              selectedJob.status
            ) && (

              <button
                type="button"
                className="dp-primary-btn"
                onClick={() =>
                  openAssignment(selectedJob, true)
                }
              >

                <UserCheck size={17} />

                {selectedJob.status === "Assigned"
                  ? "Reassign Technician"
                  : "Assign Technician"}

              </button>

            )

          }
        >

          {renderDetails([

            ["Ticket ID", selectedJob.id],

            ["Customer ID", selectedJob.customerId],

            ["Customer Name", selectedJob.customer],

            ["Mobile Number", selectedJob.phone],

            ["Complaint Source", selectedJob.source],

            ["Service Category", selectedJob.category],


            ["Current Status", selectedJob.status],

            ["Service Address", selectedJob.address],

            ["City", selectedJob.city],

            ["Registered Date", formatDate(selectedJob.date)],

            ["Service Date", formatDate(selectedJob.serviceDate)],

            ["Preferred Time", selectedJob.serviceTime],

            ["Technician", selectedJob.technician || "Not Assigned"],

            ["Technician ID", selectedJob.technicianId || "—"],

            ["Assignment Method", selectedJob.assignmentMethod || "Pending"]

          ])}

          <div className="dp-description-box">

            <h3>{selectedJob.subject}</h3>

            <p>{selectedJob.description}</p>

          </div>

          <h3 className="dp-history-title">

            <History size={19} />

            Assignment History

          </h3>

          {!selectedJob.history?.length ? (

            <p className="dp-empty">

              No additional assignment history recorded.

            </p>

          ) : (

            selectedJob.history.map((item) => (

              <div
                className="dp-history-item"
                key={item.id}
              >

                <strong>{item.action}</strong>

                <p>

                  {item.previousTechnician}

                  {" → "}

                  {item.newTechnician}

                </p>

                <p>Reason: {item.reason}</p>

                <small>

                  {new Date(item.timestamp)
                    .toLocaleString("en-IN")}

                  {" | "}

                  {item.performedBy}

                </small>

              </div>

            ))

          )}

          <div className="dp-info">

            <ShieldCheck size={20} />

            Original customer complaint details
            are read-only.

          </div>

        </DispatcherModal>

      )}

      {/* =================================
          TECHNICIAN ASSIGNMENT POPUP
      ================================= */}

      {modal?.type === "assign" && selectedJob && (

        <DispatcherModal
          key="job-assignment"
          title={
            selectedJob.status === "Assigned"
              ? "Reassign Technician"
              : "Assign Technician"
          }
          subtitle={selectedJob.id}
          onClose={closeModal}
          footer={

            <button
              type="submit"
              form="dp-assignment-form"
              className="dp-primary-btn"
              disabled={!selectedTechnician}
            >

              <UserCheck size={17} />

              Confirm Assignment

            </button>

          }
        >

          {renderDetails([

            ["Customer", selectedJob.customer],

            ["Service Category", selectedJob.category],

            ["Required Skill", requiredSkill(selectedJob.category) || "Review Required"],


            ["Service Location", `${selectedJob.address}, ${selectedJob.city}`],

            ["Current Technician", selectedJob.technician || "Not Assigned"]

          ])}

          <div className="dp-info">

            <ShieldCheck size={21} />

            Only matching skills, service city,
            duty status and available workload
            capacity are considered.

          </div>

          <h3 className="dp-history-title">

            <Users size={20} />

            Eligible Technicians ({eligibleTechnicians.length})

          </h3>

          {error && (

            <div className="dp-error" role="alert">

              {error}

            </div>

          )}

          <form
            id="dp-assignment-form"
            onSubmit={assignTechnician}
          >

            {eligibleTechnicians.length === 0 && (

              <div className="dp-error">

                No eligible technician available.
                The job will remain in its current status.

              </div>

            )}

            {eligibleTechnicians.map((technician, index) => (

              <label
                key={technician.id}
                className={`dp-technician-option ${
                  selectedTechnician === technician.id
                    ? "selected"
                    : ""
                }`}
              >

                <input
                  type="radio"
                  name="technician"
                  value={technician.id}
                  checked={
                    selectedTechnician === technician.id
                  }
                  onChange={() => {

                    setSelectedTechnician(technician.id);

                    setError("");

                  }}
                  required
                />

                <div className="dp-option-details">

                  <strong>

                    {technician.name}

                    {" — "}

                    {technician.id}

                  </strong>

                  <small>

                    Skills: {technician.skills.join(", ")}

                  </small>

                  <small>

                    {technician.area}, {technician.city}

                  </small>

                  <small>

                    Active Jobs: {getWorkload(technician.id)}
                    /{maxWorkload}

                  </small>

                </div>

                {index === 0 && (

                  <span className="dp-recommended">

                    Recommended

                  </span>

                )}

              </label>

            ))}

            {selectedJob.status === "Assigned" && (

              <label className="dp-reason-label">

                Reassignment Reason *

                <textarea
                  required
                  rows={4}
                  placeholder="Explain why the technician must be changed..."
                  value={assignmentReason}
                  onChange={(event) =>
                    setAssignmentReason(event.target.value)
                  }
                />

              </label>

            )}

          </form>

        </DispatcherModal>

      )}

    </div>

  );

}

export default DispatcherDashboard;