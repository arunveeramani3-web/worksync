import { useState, useEffect, useRef } from "react";

import TechnicianSidebar from "../components/TechnicianSidebar";

import {
  ClipboardList,
  CheckCircle,
  Clock,
  MapPin,
  Navigation,
  Wrench,
  CalendarDays,
  Package,
  Camera,
  Phone,
  Activity,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  X,
  Plus,
  Trash2,
  Eye
} from "lucide-react";

/* =========================================
   DEMO CONFIGURATION
========================================= */

const technician = {
  id: "EMP-001",
  name: "Kumar",
  designation: "Network Technician"
};

const ARRIVAL_RADIUS = 100;
const GPS_ACCURACY = 15;

// Simulated distance from customer location.
const DEMO_DISTANCES = [600, 300, 70, 25];

const ACTIVE_STATUSES = [
  "Accepted",
  "On the Way",
  "Arrived",
  "In Progress"
];

const HISTORY_STATUSES = [
  "Resolved",
  "Closed",
  "Rejected"
];

const SERVICE_STEPS = [
  "Accepted",
  "On the Way",
  "Arrived",
  "In Progress",
  "Resolved"
];

/* =========================================
   COMMON UTILITIES
========================================= */

function localDate(value = Date.now()) {

  const date = new Date(value);

  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0")
  ].join("-");
}

function formatTime(value) {

  if (!value) return "—";

  return new Date(value).toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit"
  });
}

function duration(start, end) {

  if (!start || !end) return "—";

  const seconds = Math.max(
    0,
    Math.floor((end - start) / 1000)
  );

  const hours = Math.floor(seconds / 3600);

  const minutes = Math.floor(
    (seconds % 3600) / 60
  );

  return [
    hours,
    minutes,
    seconds % 60
  ].map((value) =>
    String(value).padStart(2, "0")
  ).join(":");
}

function money(value) {

  return Number(value).toLocaleString("en-IN", {
    style: "currency",
    currency: "INR"
  });
}

function materialTotal(job) {

  return job.materials.reduce(
    (total, item) => total + item.amount,
    0
  );
}

function addHistory(job, action, timestamp, note = "") {

  return [
    ...job.history,
    { action, timestamp, note }
  ];
}

function isTracking(job) {

  return Boolean(
    job.journeyStartedAt &&
    ["Accepted", "On the Way"].includes(job.status)
  );
}

/* =========================================
   LOCATION UPDATE ENGINE

   GPS samples are simulated for frontend.
   Replace the sample provider during integration.
========================================= */

function applyLocationSample(job, sample, timestamp) {

  if (!isTracking(job)) return job;

  const { distance, accuracy } = sample;

  let status = job.status;
  let history = job.history;

  // Movement confirmation.
  if (
    status === "Accepted" &&
    job.distance - distance >= 30 &&
    accuracy <= 30
  ) {

    status = "On the Way";

    history = [
      ...history,
      {
        action: "On the Way",
        timestamp,
        note: "Movement detected by demo location engine"
      }
    ];
  }

  // Conservative arrival check:
  // Distance + accuracy must be inside the zone.
  const insideZone =
    accuracy <= 30 &&
    distance + accuracy <= ARRIVAL_RADIUS;

  const insideSamples = insideZone
    ? job.insideSamples + 1
    : 0;

  // Require two consecutive suitable samples.
  const arrived =
    status === "On the Way" &&
    insideSamples >= 2;

  if (arrived) {

    status = "Arrived";

    history = [
      ...history,
      {
        action: "Arrived",
        timestamp,
        note: "Demo geofence arrival detected"
      }
    ];
  }

  return {
    ...job,

    status,
    history,
    distance,
    gpsAccuracy: accuracy,
    insideSamples,

    locationIndex: job.locationIndex + 1,

    arrivedAt: arrived
      ? timestamp
      : job.arrivedAt,

    arrivalPrompt: arrived
      ? true
      : job.arrivalPrompt
  };
}

/* =========================================
   COMMON UI COMPONENTS
========================================= */

function Status({ value }) {

  return (
    <span
      className={`tc-status tc-${value
        .toLowerCase()
        .replaceAll(" ", "-")}`}
    >
      {value}
    </span>
  );
}

function Empty({ text }) {

  return (
    <div className="tc-empty">
      <ClipboardList size={35} />
      <p>{text}</p>
    </div>
  );
}

function Modal({ title, children, onClose }) {

  const dialogRef = useRef(null);

  useEffect(() => {

    const dialog = dialogRef.current;
    const oldOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    if (dialog && !dialog.open) {
      dialog.showModal();
    }

    return () => {

      if (dialog?.open) {
        dialog.close();
      }

      document.body.style.overflow = oldOverflow;
    };

  }, []);

  return (
    <dialog
      ref={dialogRef}
      className="tc-modal"
      aria-label={title}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >

      <div className="tc-modal-header">

        <h2>{title}</h2>

        <button
          type="button"
          className="tc-icon-btn"
          aria-label="Close popup"
          onClick={onClose}
        >
          <X size={20} />
        </button>

      </div>

      <div className="tc-modal-body">
        {children}
      </div>

    </dialog>
  );
}

function JobSummary({ job }) {

  return (
    <>
      <div className="tc-job-top">

        <strong className="tc-ticket">
          {job.id}
        </strong>


      </div>

      <h3>{job.subject}</h3>

      <p className="tc-muted">
        {job.description}
      </p>

      <div className="tc-job-info">

        <span>
          <MapPin size={16} />
          {job.address}
        </span>

        <span>
          <CalendarDays size={16} />
          {job.serviceDate} | {job.serviceTime}
        </span>

        <span>
          <Phone size={16} />
          {job.customer} · {job.phone}
        </span>

      </div>
    </>
  );
}

/* =========================================
   SERVICE PROGRESS
========================================= */

function ServiceProgress({ job }) {

  const current = SERVICE_STEPS.indexOf(job.status);

  return (
    <div className="tc-service-progress">

      {SERVICE_STEPS.map((step, index) => (

        <div
          key={step}
          className={`tc-progress-step ${
            index < current
              ? "done"
              : index === current
                ? "current"
                : ""
          }`}
        >

          <div className="tc-step-circle">

            {index < current
              ? <CheckCircle size={20} />
              : index + 1}

          </div>

          <span>{step}</span>

        </div>

      ))}

    </div>
  );
}

/* =========================================
   LOCATION TRACKING DISPLAY
========================================= */

function LocationTracker({ job }) {

  const progress = Math.max(
    0,
    Math.min(100, ((800 - job.distance) / 800) * 100)
  );

  return (
    <section className="tc-tracking-box">

      <div className="tc-section-heading">

        <Navigation size={23} />

        <div>
          <h3>Journey Tracking</h3>
          <p>Simulated location updates</p>
        </div>

      </div>

      <div className="tc-tracking-visual">

        <div className="tc-tracking-start">
          <Navigation size={24} />
          <small>Technician</small>
        </div>

        <div className="tc-route-line">

          <div
            className="tc-route-progress"
            style={{ width: `${progress}%` }}
          />

        </div>

        <div className="tc-tracking-end">
          <MapPin size={26} />
          <small>Customer</small>
        </div>

      </div>

      <div className="tc-tracking-stats">

        <div>
          <small>Remaining Distance</small>
          <strong>{job.distance} m</strong>
        </div>

        <div>
          <small>Arrival Zone</small>
          <strong>{ARRIVAL_RADIUS} m</strong>
        </div>

        <div>
          <small>GPS Accuracy (Demo)</small>
          <strong>
            {job.gpsAccuracy ?? "—"}
            {job.gpsAccuracy !== null ? " m" : ""}
          </strong>
        </div>

      </div>

      <div className="tc-info">

        <ShieldCheck size={19} />

        {job.status === "Accepted"
          ? "Waiting for movement detection..."
          : "Demo journey in progress. Arrival will be detected automatically."}

      </div>

    </section>
  );
}

/* =========================================
   MATERIALS EDITOR
========================================= */

function MaterialsEditor({ job, onAdd, onRemove }) {

  const [name, setName] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [unitPrice, setUnitPrice] = useState("");
  const [error, setError] = useState("");

  function submitMaterial(event) {

    event.preventDefault();

    const qty = Number(quantity);
    const price = Number(unitPrice);

    if (
      !name.trim() ||
      !quantity.trim() ||
      !unitPrice.trim() ||
      !Number.isFinite(qty) ||
      !Number.isFinite(price) ||
      qty <= 0 ||
      price < 0 ||
      qty > 10000 ||
      price > 1000000
    ) {

      setError("Enter valid material details.");
      return;
    }

    onAdd({
      name: name.trim(),
      quantity: qty,
      unitPrice: price,
      amount: Math.round(qty * price * 100) / 100
    });

    setName("");
    setQuantity("1");
    setUnitPrice("");
    setError("");
  }

  return (
    <>
      <form
        className="tc-white-form"
        onSubmit={submitMaterial}
      >

        <h3>Record Material Usage</h3>

        <div className="tc-form-grid">

          <label>
            Material / Equipment Name *

            <input
              required
              maxLength={100}
              value={name}
              onChange={(event) =>
                setName(event.target.value)
              }
              placeholder="Example: Network Cable"
            />
          </label>

          <label>
            Quantity *

            <input
              required
              type="number"
              min="0.01"
              max="10000"
              step="0.01"
              value={quantity}
              onChange={(event) =>
                setQuantity(event.target.value)
              }
            />
          </label>

          <label>
            Unit Cost (₹) *

            <input
              required
              type="number"
              min="0"
              max="1000000"
              step="0.01"
              value={unitPrice}
              onChange={(event) =>
                setUnitPrice(event.target.value)
              }
              placeholder="0.00"
            />
          </label>

          <div className="tc-cost-preview">

            <small>Estimated Amount</small>

            <strong>
              {money(
                Number.isFinite(Number(quantity) * Number(unitPrice))
                  ? Number(quantity) * Number(unitPrice)
                  : 0
              )}
            </strong>

          </div>

        </div>

        {error && (
          <div className="tc-error">{error}</div>
        )}

        <button className="tc-primary" type="submit">
          <Plus size={18} />
          Add Material
        </button>

      </form>

      <section className="tc-material-list">

        <h3>Materials Used</h3>

        {!job.materials.length && (
          <Empty text="No materials recorded for this job." />
        )}

        {job.materials.map((item) => (

          <div className="tc-material-row" key={item.id}>

            <div className="tc-material-icon">
              <Package size={22} />
            </div>

            <div className="tc-material-name">

              <strong>{item.name}</strong>

              <small>
                {item.quantity} × {money(item.unitPrice)}
              </small>

            </div>

            <strong>{money(item.amount)}</strong>

            <button
              type="button"
              className="tc-delete"
              aria-label={`Remove ${item.name}`}
              onClick={() => onRemove(item.id)}
            >
              <Trash2 size={17} />
            </button>

          </div>

        ))}

        <div className="tc-total">

          <span>Total Material Expense</span>

          <strong>
            {money(materialTotal(job))}
          </strong>

        </div>

      </section>
    </>
  );
}

/* =========================================
   SERVICE COMPLETION REPORT
========================================= */

function ReportEditor({
  job,
  onPatch,
  onResolve
}) {

  const [error, setError] = useState("");
  const [reading, setReading] = useState(false);

  function selectPhoto(event, field) {

    const file = event.target.files?.[0];

    event.target.value = "";

    if (!file) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp"
    ];

    if (
      !allowedTypes.includes(file.type) ||
      file.size > 3 * 1024 * 1024
    ) {

      setError(
        "Select a JPG, PNG or WEBP image under 3 MB."
      );

      return;
    }

    setError("");
    setReading(true);

    const reader = new FileReader();

    reader.onload = () => {

      onPatch({
        [field]: String(reader.result)
      });

      setReading(false);
    };

    reader.onerror = () => {

      setError("Unable to read the selected photo.");
      setReading(false);
    };

    reader.readAsDataURL(file);
  }

  function submitReport(event) {

    event.preventDefault();

    if (!job.report.notes.trim()) {

      setError("Service notes are mandatory.");
      return;
    }

    if (!job.report.confirmation) {

      setError("Select customer confirmation status.");
      return;
    }

    if (
      job.report.confirmation === "Follow-up Required" &&
      !job.report.confirmationReason.trim()
    ) {

      setError("Enter the reason for customer follow-up.");
      return;
    }

    setError("");
    onResolve();
  }

  return (
    <form
      className="tc-white-form"
      onSubmit={submitReport}
    >

      <div className="tc-section-heading">

        <ClipboardList size={25} />

        <div>
          <h3>Service Completion Report</h3>
          <p>Record the work performed at the customer location.</p>
        </div>

      </div>

      <label>
        Work Completed / Service Notes *

        <textarea
          required
          rows={5}
          maxLength={2000}
          value={job.report.notes}
          onChange={(event) =>
            onPatch({ notes: event.target.value })
          }
          placeholder="Explain the problem, work completed and solution..."
        />
      </label>

      <div className="tc-photo-grid">

        {[
          ["beforePhoto", "Before Service"],
          ["afterPhoto", "After Service"]
        ].map(([field, label]) => (

          <div className="tc-photo-upload" key={field}>

            <Camera size={25} />

            <strong>{label}</strong>

            {job.report[field] ? (

              <>
                <img
                  src={job.report[field]}
                  alt={label}
                />

                <button
                  type="button"
                  className="tc-secondary"
                  disabled={reading}
                  onClick={() => onPatch({ [field]: "" })}
                >
                  Remove Photo
                </button>
              </>

            ) : (

              <input
                aria-label={`${label} photo`}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                disabled={reading}
                onChange={(event) =>
                  selectPhoto(event, field)
                }
              />

            )}

          </div>

        ))}

      </div>

      <p className="tc-muted">
        Optional service photos. Obtain customer permission
        before taking photos. Files are previewed locally only.
      </p>

      <label>
        Customer Confirmation *

        <select
          required
          value={job.report.confirmation}
          onChange={(event) =>
            onPatch({
              confirmation: event.target.value,
              confirmationReason: ""
            })
          }
        >

          <option value="">
            Select confirmation status
          </option>

          <option value="Confirmed in Person">
            Customer confirmed service in person
          </option>

          <option value="Follow-up Required">
            Customer confirmation pending
          </option>

        </select>

      </label>

      {job.report.confirmation === "Follow-up Required" && (

        <label>
          Follow-up Reason *

          <textarea
            required
            rows={3}
            maxLength={500}
            value={job.report.confirmationReason}
            onChange={(event) =>
              onPatch({
                confirmationReason: event.target.value
              })
            }
          />

        </label>

      )}

      <div className="tc-total">

        <span>Recorded Material Expense</span>

        <strong>
          {money(materialTotal(job))}
        </strong>

      </div>

      <div className="tc-info">

        <ShieldCheck size={20} />

        This submits a resolved service report.
        Final complaint closure requires customer care verification.

      </div>

      {error && (
        <div className="tc-error">{error}</div>
      )}

      <button
        type="submit"
        className="tc-primary tc-full"
        disabled={reading}
      >

        <CheckCircle size={20} />

        {reading
          ? "Reading Photo..."
          : "Submit Service Completion"}

      </button>

    </form>
  );
}

/* =========================================
   MAIN TECHNICIAN DASHBOARD
========================================= */

function TechnicianDashboard() {

  const [page, setPage] = useState("Dashboard");

  const [jobs, setJobs] = useState([]);

  const [selectedId, setSelectedId] = useState("");

  const [now, setNow] = useState(Date.now());

  const [notice, setNotice] = useState("");

  const [error, setError] = useState("");

  const [rejectId, setRejectId] = useState(null);

  const [rejectReason, setRejectReason] = useState("");

  const [detailId, setDetailId] = useState(null);

  const [scheduleDate, setScheduleDate] = useState("");

  const today = localDate(now);

  /* =======================================
     DERIVED DATA
  ======================================= */

  const newJobs = jobs.filter(
    (job) => job.status === "Assigned"
  );

  const activeJobs = jobs.filter(
    (job) => ACTIVE_STATUSES.includes(job.status)
  );

  const historyJobs = jobs.filter(
    (job) => HISTORY_STATUSES.includes(job.status)
  );

  const resolvedToday = jobs.filter(
    (job) =>
      ["Resolved", "Closed"].includes(job.status) &&
      job.resolvedAt &&
      localDate(job.resolvedAt) === today
  );

  const appointmentsToday = jobs.filter(
    (job) =>
      job.serviceDate === today &&
      job.status !== "Rejected"
  );

  // Only one field service journey at a time.
  const currentVisit = activeJobs.find(
    (job) => Boolean(job.journeyStartedAt)
  );

  const trackingId = jobs.find(isTracking)?.id;

  const selectedJob =
    activeJobs.find((job) => job.id === selectedId) ||
    currentVisit ||
    activeJobs[0];

  const materialJobs = activeJobs.filter(
    (job) => job.status === "In Progress"
  );

  const materialJob =
    materialJobs.find((job) => job.id === selectedId) ||
    materialJobs[0];

  const detailJob = jobs.find(
    (job) => job.id === detailId
  );

  /* =======================================
     SERVICE CLOCK
  ======================================= */

  useEffect(() => {

    const timer = setInterval(() => {
      setNow(Date.now());
    }, 1000);

    return () => clearInterval(timer);

  }, []);

  /* =======================================
     DEMO LOCATION TRACKING

     Location update every four seconds.
  ======================================= */

  useEffect(() => {

    if (!trackingId) return;

    const timer = setInterval(() => {

      const timestamp = Date.now();

      setJobs((previous) =>
        previous.map((job) => {

          if (
            job.id !== trackingId ||
            !isTracking(job)
          ) {
            return job;
          }

          const distance =
            DEMO_DISTANCES[
              Math.min(
                job.locationIndex,
                DEMO_DISTANCES.length - 1
              )
            ];

          return applyLocationSample(
            job,
            {
              distance,
              accuracy: GPS_ACCURACY
            },
            timestamp
          );

        })
      );

    }, 4000);

    return () => clearInterval(timer);

  }, [trackingId]);

  /* =======================================
     NAVIGATION
  ======================================= */

  function navigate(nextPage, jobId) {

    setPage(nextPage);

    if (jobId) {
      setSelectedId(jobId);
    }

    setError("");
    setNotice("");
    setRejectId(null);
    setDetailId(null);
  }

  /* =======================================
     CONTROLLED JOB UPDATE
  ======================================= */

  function updateJob(id, allowedStatuses, update) {

    setJobs((previous) =>
      previous.map((job) =>
        job.id === id &&
        allowedStatuses.includes(job.status)
          ? update(job)
          : job
      )
    );
  }

  /* =======================================
     ACCEPT / REJECT
  ======================================= */

  function acceptJob(id) {

    const timestamp = Date.now();

    updateJob(id, ["Assigned"], (job) => ({
      ...job,
      status: "Accepted",
      acceptedAt: timestamp,
      history: addHistory(job, "Accepted", timestamp)
    }));

    setNotice(`${id} accepted successfully.`);
  }

  function rejectJob(event) {

    event.preventDefault();

    const reason = rejectReason.trim();

    if (!reason || !rejectId) return;

    const timestamp = Date.now();

    updateJob(rejectId, ["Assigned"], (job) => ({
      ...job,
      status: "Rejected",
      rejectionReason: reason,
      rejectedAt: timestamp,
      history: addHistory(
        job,
        "Rejected",
        timestamp,
        reason
      )
    }));

    setNotice(
      `${rejectId} rejected. Dispatcher reassignment integration pending.`
    );

    setRejectId(null);
    setRejectReason("");
  }

  /* =======================================
     START JOURNEY

     Prevent simultaneous customer visits.
  ======================================= */

  function startJourney(job) {

    if (
      job.status !== "Accepted" ||
      job.journeyStartedAt
    ) return;

    if (
      currentVisit &&
      currentVisit.id !== job.id
    ) {

      setError(
        "Complete your current service visit before starting another journey."
      );

      return;
    }

    const timestamp = Date.now();

    setJobs((previous) => {

      const busy = previous.some(
        (item) =>
          item.id !== job.id &&
          ACTIVE_STATUSES.includes(item.status) &&
          item.journeyStartedAt
      );

      if (busy) return previous;

      return previous.map((item) =>

        item.id === job.id &&
        item.status === "Accepted" &&
        !item.journeyStartedAt

          ? {
              ...item,

              journeyStartedAt: timestamp,

              history: addHistory(
                item,
                "Journey Started",
                timestamp,
                "Demo location tracking enabled"
              )
            }

          : item
      );

    });

    setError("");
  }

  /* =======================================
     CUSTOMER WAITING / START SERVICE
  ======================================= */

  function waitForCustomer(id) {

    updateJob(id, ["Arrived"], (job) => ({
      ...job,
      arrivalPrompt: false
    }));
  }

  function startService(id) {

    const timestamp = Date.now();

    updateJob(id, ["Arrived"], (job) => ({
      ...job,

      status: "In Progress",

      arrivalPrompt: false,

      serviceStartedAt: timestamp,

      history: addHistory(
        job,
        "In Progress",
        timestamp,
        "Technician confirmed service start"
      )
    }));

    setNotice("Service started. Timer is running.");
  }

  /* =======================================
     EQUIPMENT & MATERIALS
  ======================================= */

  function addMaterial(jobId, material) {

    updateJob(jobId, ["In Progress"], (job) => ({

      ...job,

      materials: [
        ...job.materials,
        {
          ...material,

          id: Math.max(
            0,
            ...job.materials.map((item) => item.id)
          ) + 1
        }
      ]
    }));
  }

  function removeMaterial(jobId, materialId) {

    updateJob(jobId, ["In Progress"], (job) => ({
      ...job,

      materials: job.materials.filter(
        (item) => item.id !== materialId
      )
    }));
  }

  /* =======================================
     REPORT UPDATE AND SERVICE RESOLUTION
  ======================================= */

  function patchReport(jobId, patch) {

    updateJob(jobId, ["In Progress"], (job) => ({
      ...job,
      report: {
        ...job.report,
        ...patch
      }
    }));
  }

  function resolveJob(jobId) {

    const job = jobs.find(
      (item) => item.id === jobId
    );

    if (
      !job ||
      job.status !== "In Progress" ||
      !job.report.notes.trim() ||
      !job.report.confirmation ||
      (
        job.report.confirmation === "Follow-up Required" &&
        !job.report.confirmationReason.trim()
      )
    ) return;

    const timestamp = Date.now();

    updateJob(jobId, ["In Progress"], (item) => ({
      ...item,

      status: "Resolved",

      resolvedAt: timestamp,

      history: addHistory(
        item,
        "Resolved",
        timestamp,
        "Technician submitted service report"
      )
    }));

    navigate("Service History");

    setNotice(
      `${jobId} resolved successfully. Customer care verification pending.`
    );
  }

  /* =======================================
     DASHBOARD STATISTICS
  ======================================= */

  const stats = [
    {
      title: "New Assignments",
      count: newJobs.length,
      icon: ClipboardList,
      page: "New Assignments",
      color: "blue"
    },
    {
      title: "Active Jobs",
      count: activeJobs.length,
      icon: Activity,
      page: "My Jobs",
      color: "orange"
    },
    {
      title: "Resolved Today",
      count: resolvedToday.length,
      icon: CheckCircle,
      page: "Service History",
      color: "green"
    },
    {
      title: "Today's Appointments",
      count: appointmentsToday.length,
      icon: CalendarDays,
      page: "Service Schedule",
      color: "purple"
    }
  ];

  /* =======================================
     MAIN USER INTERFACE
  ======================================= */

  return (
    <div className="tc-layout">

      <TechnicianSidebar
        activePage={page}
        setActivePage={(nextPage) => navigate(nextPage)}
      />

      <main className="tc-content">

        <header className="tc-header">

          <div>

            <small>
              WorkSync / Technician / {page}
            </small>

            <h1>
              {page === "Dashboard"
                ? "Technician Dashboard"
                : page}
            </h1>

            <p>Field Service Operations</p>

          </div>

          <div className="tc-user">

            <div className="tc-user-icon">
              <Wrench size={23} />
            </div>

            <div>

              <strong>{technician.name}</strong>

              <small>
                {technician.designation}
              </small>

              <small>
                {technician.id} · Demo
              </small>

            </div>

          </div>

        </header>

        {page !== "Dashboard" && (

          <button
            type="button"
            className="tc-back"
            onClick={() => navigate("Dashboard")}
          >
            <ArrowLeft size={17} />
            Dashboard
          </button>

        )}

        {notice && (

          <div className="tc-notice" role="status">

            <CheckCircle size={20} />

            <span>{notice}</span>

            <button
              type="button"
              aria-label="Dismiss notification"
              onClick={() => setNotice("")}
            >
              <X size={18} />
            </button>

          </div>

        )}

        {error && (

          <div className="tc-error" role="alert">
            {error}
          </div>

        )}

        {/* =================================
            DASHBOARD
        ================================= */}

        {page === "Dashboard" && (

          <>

            <section className="tc-welcome">

              <div>

                <small>FIELD SERVICE WORKSPACE</small>

                <h2>Ready for your next job?</h2>

                <p>
                  Manage assignments, customer visits,
                  materials and service reports.
                </p>

                <span>{today}</span>

              </div>

              <Wrench size={65} strokeWidth={1.3} />

            </section>

            <div className="tc-stats-grid">

              {stats.map((item) => (

                <button
                  type="button"
                  key={item.title}
                  className="tc-stat-card"
                  onClick={() => {

                    navigate(item.page);

                    if (item.page === "Service Schedule") {
                      setScheduleDate(today);
                    }
                  }}
                >

                  <div className="tc-stat-top">

                    <span>{item.title}</span>

                    <div className={`tc-stat-icon ${item.color}`}>
                      <item.icon size={24} />
                    </div>

                  </div>

                  <h2>{item.count}</h2>

                  <div className="tc-stat-bottom">
                    View Details
                    <ArrowRight size={16} />
                  </div>

                </button>

              ))}

            </div>

            <section className="tc-panel">

              <div className="tc-section-heading">
                <Activity size={24} />
                <div>
                  <h3>Next Service Action</h3>
                  <p>Continue your current work.</p>
                </div>
              </div>

              {currentVisit || activeJobs[0] ? (

                <div className="tc-job-card">

                  <JobSummary
                    job={currentVisit || activeJobs[0]}
                  />

                  <Status
                    value={(currentVisit || activeJobs[0]).status}
                  />

                  <ServiceProgress
                    job={currentVisit || activeJobs[0]}
                  />

                  <button
                    type="button"
                    className="tc-primary"
                    onClick={() =>
                      navigate(
                        "Field Service",
                        (currentVisit || activeJobs[0]).id
                      )
                    }
                  >
                    Continue Service
                    <ArrowRight size={17} />
                  </button>

                </div>

              ) : (

                <Empty text="No active service visit." />

              )}

            </section>

            <section className="tc-panel tc-quick-action">

              <ClipboardList size={35} />

              <div>
                <h3>New Job Requests</h3>
                <p>
                  {newJobs.length} assignment(s) awaiting your response.
                </p>
              </div>

              <button
                type="button"
                className="tc-primary"
                onClick={() => navigate("New Assignments")}
              >
                Review Assignments
              </button>

            </section>

          </>

        )}

        {/* =================================
            NEW ASSIGNMENTS
        ================================= */}

        {page === "New Assignments" && (

          <section className="tc-panel">

            <h3>Incoming Service Requests</h3>

            <p className="tc-muted">
              Review the customer complaint before accepting.
            </p>

            {!newJobs.length && (
              <Empty text="No new assignments available." />
            )}

            <div className="tc-job-grid">

              {newJobs.map((job) => (

                <article className="tc-job-card" key={job.id}>

                  <JobSummary job={job} />

                  <div className="tc-actions">

                    <button
                      type="button"
                      className="tc-primary"
                      onClick={() => acceptJob(job.id)}
                    >
                      <CheckCircle size={17} />
                      Accept Job
                    </button>

                    <button
                      type="button"
                      className="tc-danger"
                      onClick={() => {
                        setRejectReason("");
                        setRejectId(job.id);
                      }}
                    >
                      Reject Job
                    </button>

                  </div>

                </article>

              ))}

            </div>

          </section>

        )}

        {/* =================================
            MY JOBS
        ================================= */}

        {page === "My Jobs" && (

          <section className="tc-panel">

            <h3>Accepted & Active Service Jobs</h3>

            <p className="tc-muted">
              Open a job to continue field service operations.
            </p>

            {!activeJobs.length && (
              <Empty text="No active jobs. Review new assignments." />
            )}

            <div className="tc-job-grid">

              {activeJobs.map((job) => (

                <article className="tc-job-card" key={job.id}>

                  <JobSummary job={job} />

                  <Status value={job.status} />

                  <ServiceProgress job={job} />

                  <button
                    type="button"
                    className="tc-primary"
                    onClick={() =>
                      navigate("Field Service", job.id)
                    }
                  >
                    Open Service Workspace
                    <ArrowRight size={17} />
                  </button>

                </article>

              ))}

            </div>

          </section>

        )}

        {/* =================================
            FIELD SERVICE WORKSPACE
        ================================= */}

        {page === "Field Service" && (

          <>

            {!selectedJob ? (

              <section className="tc-panel">
                <Empty text="Accept a service assignment first." />
              </section>

            ) : (

              <>

                <section className="tc-panel">

                  <label className="tc-job-selector">

                    Select Active Job

                    <select
                      value={selectedJob.id}
                      onChange={(event) => {
                        setSelectedId(event.target.value);
                        setError("");
                      }}
                    >

                      {activeJobs.map((job) => (
                        <option key={job.id} value={job.id}>
                          {job.id} — {job.subject}
                        </option>
                      ))}

                    </select>

                  </label>

                  <div className="tc-job-card">

                    <JobSummary job={selectedJob} />

                    <Status value={selectedJob.status} />

                    <ServiceProgress job={selectedJob} />

                  </div>

                </section>

                {/* ACCEPTED: START JOURNEY */}

                {selectedJob.status === "Accepted" &&
                  !selectedJob.journeyStartedAt && (

                    <section className="tc-panel">

                      <div className="tc-section-heading">

                        <Navigation size={27} />

                        <div>
                          <h3>Ready to Travel?</h3>
                          <p>
                            Start the simulated customer journey.
                          </p>
                        </div>

                      </div>

                      <div className="tc-info">

                        This frontend demo does not access
                        your actual device location.

                      </div>

                      {currentVisit &&
                        currentVisit.id !== selectedJob.id && (

                          <div className="tc-error">
                            Another service visit is already active.
                          </div>

                        )}

                      <button
                        type="button"
                        className="tc-primary tc-full"
                        disabled={
                          Boolean(
                            currentVisit &&
                            currentVisit.id !== selectedJob.id
                          )
                        }
                        onClick={() => startJourney(selectedJob)}
                      >
                        <Navigation size={19} />
                        Start Demo Journey
                      </button>

                    </section>

                  )}

                {/* AUTOMATIC LOCATION TRACKING */}

                {isTracking(selectedJob) && (

                  <section className="tc-panel">

                    <LocationTracker job={selectedJob} />

                    <div className="tc-live-timer">

                      <Clock size={22} />

                      <div>

                        <small>Travel Duration</small>

                        <strong>
                          {duration(
                            selectedJob.journeyStartedAt,
                            now
                          )}
                        </strong>

                      </div>

                    </div>

                  </section>

                )}

                {/* ARRIVED: CUSTOMER WAITING */}

                {selectedJob.status === "Arrived" && (

                  <section className="tc-panel">

                    <div className="tc-section-heading">

                      <MapPin size={28} />

                      <div>
                        <h3>Customer Location Reached</h3>
                        <p>Demo geofence arrival detected.</p>
                      </div>

                    </div>

                    <div className="tc-info">

                      Arrived at {formatTime(selectedJob.arrivedAt)}.
                      Service will start only after confirmation.

                    </div>

                    <div className="tc-live-timer">

                      <Clock size={24} />

                      <div>

                        <small>Customer Waiting Time</small>

                        <strong>
                          {duration(selectedJob.arrivedAt, now)}
                        </strong>

                      </div>

                    </div>

                    <button
                      type="button"
                      className="tc-primary tc-full"
                      onClick={() =>
                        updateJob(
                          selectedJob.id,
                          ["Arrived"],
                          (job) => ({
                            ...job,
                            arrivalPrompt: true
                          })
                        )
                      }
                    >
                      <Wrench size={20} />
                      Ready to Start Service
                    </button>

                  </section>

                )}

                {/* IN PROGRESS: SERVICE TIMER */}

                {selectedJob.status === "In Progress" && (

                  <>

                    <section className="tc-panel">

                      <div className="tc-running-label">

                        <span />

                        SERVICE IN PROGRESS

                      </div>

                      <div className="tc-service-timer">

                        <small>Current Service Duration</small>

                        <strong>
                          {duration(
                            selectedJob.serviceStartedAt,
                            now
                          )}
                        </strong>

                        <p>
                          Started at{" "}
                          {formatTime(selectedJob.serviceStartedAt)}
                        </p>

                      </div>

                      <div className="tc-time-grid">

                        <div>
                          <small>Travel Duration</small>
                          <strong>
                            {duration(
                              selectedJob.journeyStartedAt,
                              selectedJob.arrivedAt
                            )}
                          </strong>
                        </div>

                        <div>
                          <small>Customer Waiting</small>
                          <strong>
                            {duration(
                              selectedJob.arrivedAt,
                              selectedJob.serviceStartedAt
                            )}
                          </strong>
                        </div>

                      </div>

                    </section>

                    <section className="tc-panel tc-quick-action">

                      <Package size={34} />

                      <div>

                        <h3>Equipment & Materials</h3>

                        <p>
                          {selectedJob.materials.length} items ·{" "}
                          {money(materialTotal(selectedJob))}
                        </p>

                      </div>

                      <button
                        type="button"
                        className="tc-primary"
                        onClick={() =>
                          navigate(
                            "Equipment & Materials",
                            selectedJob.id
                          )
                        }
                      >
                        Record Materials
                      </button>

                    </section>

                    <ReportEditor
                      key={selectedJob.id}
                      job={selectedJob}
                      onPatch={(patch) =>
                        patchReport(selectedJob.id, patch)
                      }
                      onResolve={() =>
                        resolveJob(selectedJob.id)
                      }
                    />

                  </>

                )}

              </>

            )}

          </>

        )}

        {/* =================================
            SERVICE SCHEDULE
        ================================= */}

        {page === "Service Schedule" && (

          <section className="tc-panel">

            <div className="tc-section-heading">

              <CalendarDays size={26} />

              <div>
                <h3>Service Appointment Planner</h3>
                <p>View your scheduled customer visits.</p>
              </div>

            </div>

            <div className="tc-schedule-filter">

              <label>

                Appointment Date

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
                className="tc-secondary"
                onClick={() => setScheduleDate(today)}
              >
                Today
              </button>

              <button
                type="button"
                className="tc-secondary"
                onClick={() => setScheduleDate("")}
              >
                All Dates
              </button>

            </div>

            <div className="tc-schedule-list">

              {jobs.filter(
                (job) =>
                  job.status !== "Rejected" &&
                  (!scheduleDate ||
                    job.serviceDate === scheduleDate)
              ).length === 0 && (

                <Empty text="No appointments for this date." />

              )}

              {jobs

                .filter(
                  (job) =>
                    job.status !== "Rejected" &&
                    (!scheduleDate ||
                      job.serviceDate === scheduleDate)
                )

                .sort((a, b) =>
                  a.serviceDate.localeCompare(b.serviceDate)
                )

                .map((job) => (

                  <article
                    key={job.id}
                    className="tc-schedule-item"
                  >

                    <div className="tc-schedule-time">

                      <Clock size={22} />

                      <strong>{job.serviceTime}</strong>

                      <small>{job.serviceDate}</small>

                    </div>

                    <div className="tc-schedule-details">

                      <small className="tc-ticket">
                        {job.id}
                      </small>

                      <h3>{job.subject}</h3>

                      <p>{job.address}</p>

                      <Status value={job.status} />

                    </div>

                    <button
                      type="button"
                      className="tc-secondary"
                      onClick={() => setDetailId(job.id)}
                    >
                      <Eye size={17} />
                      View
                    </button>

                  </article>

                ))}

            </div>

          </section>

        )}

        {/* =================================
            EQUIPMENT & MATERIALS
        ================================= */}

        {page === "Equipment & Materials" && (

          <>

            <section className="tc-panel">

              <h3>Job-wise Material Expense</h3>

              {!materialJob ? (

                <Empty text="Start a service before recording materials." />

              ) : (

                <label className="tc-job-selector">

                  Select Service Job

                  <select
                    value={materialJob.id}
                    onChange={(event) =>
                      setSelectedId(event.target.value)
                    }
                  >

                    {materialJobs.map((job) => (

                      <option key={job.id} value={job.id}>
                        {job.id} — {job.subject}
                      </option>

                    ))}

                  </select>

                </label>

              )}

            </section>

            {materialJob && (

              <>

                <MaterialsEditor
                  key={materialJob.id}
                  job={materialJob}
                  onAdd={(material) =>
                    addMaterial(materialJob.id, material)
                  }
                  onRemove={(id) =>
                    removeMaterial(materialJob.id, id)
                  }
                />

                <button
                  type="button"
                  className="tc-back"
                  onClick={() =>
                    navigate("Field Service", materialJob.id)
                  }
                >
                  <ArrowLeft size={18} />
                  Back to Service
                </button>

              </>

            )}

          </>

        )}

        {/* =================================
            SERVICE HISTORY
        ================================= */}

        {page === "Service History" && (

          <section className="tc-panel">

            <h3>Service Records & Outcomes</h3>

            <p className="tc-muted">
              Read-only resolved and rejected job history.
            </p>

            {!historyJobs.length && (
              <Empty text="No service history available yet." />
            )}

            <div className="tc-history-list">

              {[...historyJobs].reverse().map((job) => (

                <article
                  key={job.id}
                  className="tc-history-card"
                >

                  <div className="tc-job-top">

                    <strong className="tc-ticket">
                      {job.id}
                    </strong>

                    <Status value={job.status} />

                  </div>

                  <h3>{job.subject}</h3>

                  {job.status === "Rejected" ? (

                    <p>
                      Rejection Reason: {job.rejectionReason}
                    </p>

                  ) : (

                    <div className="tc-history-metrics">

                      <div>
                        <small>Travel Time</small>
                        <strong>
                          {duration(
                            job.journeyStartedAt,
                            job.arrivedAt
                          )}
                        </strong>
                      </div>

                      <div>
                        <small>Service Time</small>
                        <strong>
                          {duration(
                            job.serviceStartedAt,
                            job.resolvedAt
                          )}
                        </strong>
                      </div>

                      <div>
                        <small>Material Expense</small>
                        <strong>
                          {money(materialTotal(job))}
                        </strong>
                      </div>

                    </div>

                  )}

                  <button
                    type="button"
                    className="tc-secondary"
                    onClick={() => setDetailId(job.id)}
                  >
                    <Eye size={17} />
                    View Service Record
                  </button>

                </article>

              ))}

            </div>

          </section>

        )}

        {/* =================================
            INDIVIDUAL EMPLOYEE MODULES
        ================================= */}

        {[
          "My Performance",
          "My Attendance",
          "My Profile"
        ].includes(page) && (

          <section className="tc-panel tc-placeholder">

            <ShieldCheck size={50} />

            <h2>{page}</h2>

            <p>
              This module will be connected to the
              authenticated employee ID during backend integration.
            </p>

          </section>

        )}

        <footer className="tc-footer">
          WorkSync Enterprise | Technician Portal | Frontend Demo
        </footer>

      </main>

      {/* ===================================
          REJECTION REASON POPUP
      =================================== */}

      {rejectId && (

        <Modal
          key="reject"
          title={`Reject Assignment — ${rejectId}`}
          onClose={() => setRejectId(null)}
        >

          <form onSubmit={rejectJob}>

            <label>

              Rejection Reason *

              <textarea
                required
                rows={5}
                maxLength={500}
                value={rejectReason}
                onChange={(event) =>
                  setRejectReason(event.target.value)
                }
                placeholder="Explain why you cannot accept this job..."
              />

            </label>

            <div className="tc-modal-actions">

              <button
                type="button"
                className="tc-secondary"
                onClick={() => setRejectId(null)}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="tc-danger"
                disabled={!rejectReason.trim()}
              >
                Confirm Rejection
              </button>

            </div>

          </form>

        </Modal>

      )}

      {/* ===================================
          AUTOMATIC ARRIVAL CONFIRMATION
      =================================== */}

      {page === "Field Service" &&
        selectedJob?.status === "Arrived" &&
        selectedJob.arrivalPrompt && (

          <Modal
            key={`arrival-${selectedJob.id}`}
            title="Customer Location Reached"
            onClose={() =>
              waitForCustomer(selectedJob.id)
            }
          >

            <div className="tc-arrival-icon">
              <MapPin size={42} />
            </div>

            <h3 className="tc-center">
              Ready to start the service?
            </h3>

            <p className="tc-center tc-muted">
              {selectedJob.id} — {selectedJob.customer}
            </p>

            <div className="tc-arrival-details">

              <p>
                Location: {selectedJob.address}
              </p>

              <p>
                Distance: {selectedJob.distance} metres (Demo)
              </p>

              <p>
                Arrival Time: {formatTime(selectedJob.arrivedAt)}
              </p>

            </div>

            <button
              type="button"
              className="tc-primary tc-full"
              onClick={() =>
                startService(selectedJob.id)
              }
            >
              <CheckCircle size={20} />
              Yes, Start Service
            </button>

            <button
              type="button"
              className="tc-secondary tc-full"
              onClick={() =>
                waitForCustomer(selectedJob.id)
              }
            >
              Waiting for Customer
            </button>

          </Modal>

        )}

      {/* ===================================
          READ-ONLY SERVICE DETAILS
      =================================== */}

      {detailJob && (

        <Modal
          key="details"
          title="Service Job Details"
          onClose={() => setDetailId(null)}
        >

          <JobSummary job={detailJob} />

          <Status value={detailJob.status} />

          <div className="tc-detail-grid">

            {[
              ["Journey Start", formatTime(detailJob.journeyStartedAt)],
              ["Arrival Time", formatTime(detailJob.arrivedAt)],
              ["Service Start", formatTime(detailJob.serviceStartedAt)],
              ["Service End", formatTime(detailJob.resolvedAt)],
              ["Travel Duration", duration(detailJob.journeyStartedAt, detailJob.arrivedAt)],
              ["Waiting Time", duration(detailJob.arrivedAt, detailJob.serviceStartedAt)],
              ["Service Duration", duration(detailJob.serviceStartedAt, detailJob.resolvedAt)],
              ["Material Expense", money(materialTotal(detailJob))]
            ].map(([label, value]) => (

              <div key={label}>
                <small>{label}</small>
                <strong>{value}</strong>
              </div>

            ))}

          </div>

          {detailJob.rejectionReason && (

            <div className="tc-error">

              Rejection Reason: {detailJob.rejectionReason}

            </div>

          )}

          {["Resolved", "Closed"].includes(detailJob.status) && (

            <div className="tc-report-summary">

              <h3>Service Report</h3>

              <p>{detailJob.report.notes}</p>

              <strong>Customer Confirmation</strong>

              <p>{detailJob.report.confirmation}</p>

              {detailJob.report.confirmationReason && (
                <p>{detailJob.report.confirmationReason}</p>
              )}

              {detailJob.materials.length > 0 && (

                <>
                  <h3>Materials Used</h3>

                  {detailJob.materials.map((item) => (

                    <div
                      key={item.id}
                      className="tc-material-row"
                    >

                      <span>
                        {item.name} × {item.quantity}
                      </span>

                      <strong>{money(item.amount)}</strong>

                    </div>

                  ))}
                </>

              )}

              <div className="tc-photo-grid">

                {[
                  ["beforePhoto", "Before Service"],
                  ["afterPhoto", "After Service"]
                ].filter(([field]) =>
                  detailJob.report[field]
                ).map(([field, label]) => (

                  <div className="tc-photo-upload" key={field}>

                    <strong>{label}</strong>

                    <img
                      src={detailJob.report[field]}
                      alt={label}
                    />

                  </div>

                ))}

              </div>

            </div>

          )}

          <h3 className="tc-history-heading">
            Service Activity Timeline
          </h3>

          {detailJob.history.map((entry, index) => (

            <div
              className="tc-timeline-item"
              key={`${entry.timestamp}-${index}`}
            >

              <strong>{entry.action}</strong>

              <small>
                {new Date(entry.timestamp).toLocaleString("en-IN")}
              </small>

              {entry.note && <p>{entry.note}</p>}

            </div>

          ))}

          <button
            type="button"
            className="tc-secondary tc-full"
            onClick={() => setDetailId(null)}
          >
            Close
          </button>

        </Modal>

      )}

    </div>
  );
}

export default TechnicianDashboard;