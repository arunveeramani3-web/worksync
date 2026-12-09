// src/Pages/CustomerDashboard.jsx

import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  CalendarDays,
  Camera,
  Check,
  ClipboardList,
  Copy,
  MessageCircle,
  Plus,
  Route,
  UserRound,
  Wrench,
} from "lucide-react";

const STORAGE_KEY = "worksync.customer.portal.v1";

const DEMO_CUSTOMER = {
  name: "Demo Customer",
  email: "customer@example.com",
  phone: "",
};

const TABS = [
  ["overview", "Overview"],
  ["track", "Track Request"],
  ["history", "Service History"],
];

const SERVICES = [
  "Electrical",
  "Plumbing",
  "AC Service",
  "Appliance Repair",
  "Other",
];

const WORKFLOW = [
  {
    icon: ClipboardList,
    title: "Register your complaint",
    text: "Share the issue, service address, and preferred visit date.",
  },
  {
    icon: Route,
    title: "We coordinate your visit",
    text: "The service team reviews the request and assigns a technician.",
  },
  {
    icon: Wrench,
    title: "Follow the work",
    text: "Track your visit and review completed requests in Service History.",
  },
];

const PROGRESS_STEPS = ["Received", "Assigned", "On the way", "Completed"];

const STEP_BY_STATUS = {
  "Waiting Queue": 0,
  Unassigned: 0,
  Assigned: 1,
  Accepted: 1,
  "En Route": 2,
  "On the Way": 2,
  Arrived: 2,
  "In Progress": 2,
  Completed: 3,
  Resolved: 3,
  Closed: 3,
};

const supportNumber = (import.meta.env.VITE_WORKSYNC_WHATSAPP ?? "")
  .trim()
  .replace(/^\+/, "")
  .replace(/\s/g, "");

const instagramUsername = (import.meta.env.VITE_WORKSYNC_INSTAGRAM ?? "")
  .trim()
  .replace(/^@/, "");

const whatsappUrl = /^\d{8,15}$/.test(supportNumber)
  ? `https://wa.me/${supportNumber}?text=${encodeURIComponent(
      "Hi WorkSync, I need help with a service request."
    )}`
  : "";

const instagramUrl = /^[a-zA-Z0-9._]{1,30}$/.test(instagramUsername)
  ? `https://www.instagram.com/${instagramUsername}/`
  : "";

function today() {
  const date = new Date();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

function formatDate(value) {
  if (!value) return "";

  const date = new Date(
    /^\d{4}-\d{2}-\d{2}$/.test(value) ? `${value}T00:00:00` : value
  );

  if (Number.isNaN(date.getTime())) return "";

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function readTickets(email) {
  try {
    const saved = JSON.parse(localStorage.getItem(`${STORAGE_KEY}:${email}`));
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function isClosed(ticket) {
  return ["Completed", "Resolved", "Closed", "Cancelled"].includes(ticket.status);
}

function newestFirst(a, b) {
  return (Date.parse(b.createdDate) || 0) - (Date.parse(a.createdDate) || 0);
}

function nextUpdate(ticket) {
  if (!ticket) {
    return [
      "Register your first complaint",
      "Your ticket and its next update will appear here after you submit a request.",
    ];
  }

  switch (ticket.status) {
    case "Assigned":
    case "Accepted":
      return formatDate(ticket.confirmedDate)
        ? ["Visit confirmed", "Check this request for updates when your technician is on the way."]
        : ["Awaiting visit confirmation", "A technician has been assigned. Check here for the confirmed visit date."];
    case "En Route":
    case "On the Way":
      return ["Technician on the way", "Keep your contact number available in case the technician needs directions."];
    case "Arrived":
      return ["Technician arrived", "Check your request for the next service update."];
    case "In Progress":
      return ["Service in progress", "Check this request for the completion update."];
    default:
      return ["Awaiting assignment", "Check this request when a technician is assigned."];
  }
}

function StatusBadge({ status }) {
  const completed = ["Completed", "Resolved", "Closed"].includes(status);
  const tone = completed ? "complete" : status === "Cancelled" ? "cancelled" : "active";

  return <span className="ws-status" data-tone={tone}>{status || "Pending"}</span>;
}

function PortalHeader({ page, tab, onTab, onProfile, onSignOut }) {
  return (
    <header className="ws-wide-header">
      <div className="ws-wide-inner ws-header-layout">
        <button className="ws-brand" type="button" onClick={() => onTab("overview")}>
          <span aria-hidden="true">W</span>
          <strong>WorkSync</strong>
        </button>

        <nav className="ws-nav" aria-label="Customer navigation">
          {TABS.map(([id, label]) => (
            <button
              key={id}
              type="button"
              aria-current={page === "dashboard" && tab === id ? "page" : undefined}
              onClick={() => onTab(id)}
            >
              {label}
            </button>
          ))}
        </nav>

        <div className="ws-header-actions">
          <button className="ws-primary" type="button" onClick={() => onTab("book")}>
            <Plus size={17} aria-hidden="true" /> Register Complaint
          </button>

          <details className="ws-account-menu" key={`${page}-${tab}`}>
            <summary>My Account</summary>
            <div>
              <button type="button" onClick={onProfile}>My Profile</button>
              <button type="button" onClick={onSignOut}>Sign Out</button>
            </div>
          </details>
        </div>
      </div>
    </header>
  );
}

function PortalFooter() {
  return (
    <footer className="ws-wide-footer">
      <div className="ws-wide-inner ws-footer-layout">
        <strong>WorkSync</strong>

        {whatsappUrl && (
          <div>
            <span>Support number</span>
            <a href={`tel:+${supportNumber}`}>+{supportNumber}</a>
          </div>
        )}

        <span>© {new Date().getFullYear()} WorkSync</span>
      </div>
    </footer>
  );
}

function SupportCard() {
  return (
    <section className="ws-card ws-support-card">
      <h2>Need help?</h2>

      {(whatsappUrl || instagramUrl) ? (
        <div className="ws-socials">
          {whatsappUrl && (
            <a
              className="ws-whatsapp"
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              <MessageCircle size={25} aria-hidden="true" />
              WhatsApp
            </a>
          )}

          {instagramUrl && (
            <a
              className="ws-instagram"
              href={instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Camera size={25} aria-hidden="true" />
              Instagram
            </a>
          )}
        </div>
      ) : (
        <p className="ws-muted">Support links will appear here when available.</p>
      )}

      <p className="ws-muted">Keep your ticket ID handy when contacting support.</p>
    </section>
  );
}

function VisitProgress({ status }) {
  const current = STEP_BY_STATUS[status] ?? 0;

  return (
    <ol className="ws-progress" aria-label="Visit progress">
      {PROGRESS_STEPS.map((label, index) => (
        <li
          key={label}
          aria-current={index === current ? "step" : undefined}
          data-step={index < current ? "complete" : index === current ? "current" : "upcoming"}
        >
          <span className="ws-progress-dot" aria-hidden="true">
            {index < current && <Check size={13} />}
          </span>
          {label}
        </li>
      ))}
    </ol>
  );
}

function ActiveRequest({ ticket, onView }) {
  const [copyMessage, setCopyMessage] = useState("");
  const confirmed = formatDate(ticket.confirmedDate);
  const preferred = formatDate(ticket.preferredDate);

  async function copyTicket() {
    try {
      await navigator.clipboard.writeText(ticket.ticketId);
      setCopyMessage("Ticket ID copied.");
    } catch {
      setCopyMessage("Copy unavailable. Select the ticket ID to copy it.");
    }
  }

  return (
    <section className="ws-card ws-active-card">
      <h2>Active request</h2>
      <h3>{ticket.problemType}</h3>

      <div className="ws-ticket-meta">
        <span>{ticket.ticketId}</span>
        <StatusBadge status={ticket.status} />
      </div>

      <dl className="ws-visit-facts">
        <div>
          <CalendarDays size={25} aria-hidden="true" />
          <div>
            <dt>{confirmed ? "Confirmed visit" : "Preferred date"}</dt>
            <dd>
              {confirmed || preferred || "Pending"}
              {confirmed && ticket.confirmedTime && <> · {ticket.confirmedTime}</>}
            </dd>
            {!confirmed && <small>Awaiting confirmation</small>}
          </div>
        </div>

        <div>
          <UserRound size={25} aria-hidden="true" />
          <div>
            <dt>Technician</dt>
            <dd>{ticket.technician || "Awaiting assignment"}</dd>
          </div>
        </div>
      </dl>

      <VisitProgress status={ticket.status} />

      <div className="ws-actions">
        <button className="ws-primary" type="button" onClick={() => onView(ticket)}>
          View Details
        </button>
        <button className="ws-text-action" type="button" onClick={copyTicket}>
          <Copy size={17} aria-hidden="true" /> Copy ticket ID
        </button>
      </div>

      {copyMessage && <p className="ws-muted" role="status">{copyMessage}</p>}
    </section>
  );
}

function Overview({ customer, requests, active, onTab, onView }) {
  const latest = [...active].sort(newestFirst)[0];
  const recent = requests
    .filter((ticket) => ticket.ticketId !== latest?.ticketId)
    .sort(newestFirst)
    .slice(0, 5);

  const [updateTitle, updateMessage] = nextUpdate(latest);

  return (
    <div className="ws-overview">
      <div className="ws-page-title">
        <h1>Service Centre</h1>
        <p>Manage requests and technician visits</p>
      </div>

      <div className="ws-service-grid">
        {latest ? (
          <ActiveRequest key={latest.ticketId} ticket={latest} onView={onView} />
        ) : (
          <section className="ws-card ws-first-request">
            <p className="ws-welcome">Welcome, {customer.name}</p>
            <h2>{requests.length ? "No active requests" : "How WorkSync works"}</h2>

            {requests.length ? (
              <p className="ws-muted">Your previous requests are available in Service History.</p>
            ) : (
              <ol className="ws-workflow">
                {WORKFLOW.map(({ icon: Icon, title, text }) => (
                  <li key={title}>
                    <Icon size={22} aria-hidden="true" />
                    <h3>{title}</h3>
                    <p>{text}</p>
                  </li>
                ))}
              </ol>
            )}

            <button className="ws-primary" type="button" onClick={() => onTab("book")}>
              {requests.length ? "Register Complaint" : "Register your first complaint"}
            </button>
          </section>
        )}

        <div className="ws-service-side">
          <section className="ws-next-card">
            <h2>Next update</h2>
            <h3>{updateTitle}</h3>
            <p>{updateMessage}</p>

            {latest && STEP_BY_STATUS[latest.status] >= 1 && (
              <button className="ws-text-action" type="button" onClick={() => onView(latest)}>
                View Visit Details <ArrowRight size={17} aria-hidden="true" />
              </button>
            )}
          </section>

          <SupportCard />
        </div>
      </div>

      {recent.length > 0 && (
        <section className="ws-card">
          <div className="ws-section-heading">
            <h2>Recent requests</h2>
            <button className="ws-text-action" type="button" onClick={() => onTab("history")}>
              View History <ArrowRight size={17} aria-hidden="true" />
            </button>
          </div>

          <div className="ws-table-scroll">
            <table>
              <thead>
                <tr>
                  <th scope="col">Ticket</th>
                  <th scope="col">Service</th>
                  <th scope="col">Status</th>
                </tr>
              </thead>
              <tbody>
                {recent.map((ticket) => (
                  <tr key={ticket.ticketId}>
                    <td>
                      <button className="ws-text-action" type="button" onClick={() => onView(ticket)}>
                        {ticket.ticketId}
                      </button>
                    </td>
                    <td>{ticket.problemType}</td>
                    <td><StatusBadge status={ticket.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}

function AccountForm({ page, registered, notice, onRegister, onSignIn, onPage }) {
  const [error, setError] = useState("");
  const registering = page === "register";

  function submit(event) {
    event.preventDefault();
    setError("");

    const form = new FormData(event.currentTarget);
    const email = String(form.get("email") ?? "").trim().toLowerCase();

    if (!registering) {
      if (registered?.email !== email) {
        setError("Use your demo registration email or open the demo dashboard.");
        return;
      }

      onSignIn(registered);
      return;
    }

    const name = String(form.get("name") ?? "").trim();
    const phone = String(form.get("phone") ?? "").trim();
    const password = String(form.get("password") ?? "");

    if (!name || !/^\d{10}$/.test(phone)) {
      setError("Enter your name and a 10-digit mobile number.");
      return;
    }

    if (password.length < 8 || password !== form.get("confirmPassword")) {
      setError("Use at least 8 characters and enter the same password twice.");
      return;
    }

    onRegister({ name, email, phone });
  }

  return (
    <section className="ws-card ws-account-card">
      <h1>{registering ? "Create an Account" : "Customer Sign In"}</h1>
      <p className="ws-muted">
        Frontend demo. Password fields demonstrate form validation.
        Passwords are never saved or verified.
      </p>

      {notice && <p className="ws-notice" role="status">{notice}</p>}

      <form className="ws-form" onSubmit={submit}>
        {registering && (
          <div className="ws-form-grid">
            <label>
              Full name
              <input name="name" autoComplete="name" maxLength={100} required />
            </label>
            <label>
              Mobile number
              <input
                name="phone"
                type="tel"
                inputMode="numeric"
                autoComplete="tel-national"
                pattern="[0-9]{10}"
                maxLength={10}
                required
              />
            </label>
          </div>
        )}

        <label>
          Email address
          <input
            name="email"
            type="email"
            autoComplete="email"
            defaultValue={registering ? "" : registered?.email ?? ""}
            required
          />
        </label>

        <label>
          Password
          <input
            name="password"
            type="password"
            autoComplete={registering ? "new-password" : "current-password"}
            minLength={8}
            required
          />
        </label>

        {registering && (
          <label>
            Confirm password
            <input
              name="confirmPassword"
              type="password"
              autoComplete="new-password"
              minLength={8}
              required
            />
          </label>
        )}

        {error && <p role="alert">{error}</p>}
        <button className="ws-primary" type="submit">
          {registering ? "Create Demo Account" : "Sign In to Demo"}
        </button>
      </form>

      <div className="ws-actions">
        <button type="button" onClick={() => onPage(registering ? "signin" : "register")}>
          {registering ? "Back to Sign In" : "New Customer? Create an Account"}
        </button>
        <button type="button" onClick={() => onSignIn(DEMO_CUSTOMER)}>
          Open Demo Dashboard
        </button>
      </div>
    </section>
  );
}

function ComplaintForm({ customer, onBook }) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function submit(event) {
    event.preventDefault();
    if (saving) return;

    const fields = Object.fromEntries(
      [...new FormData(event.currentTarget)].map(([name, value]) => [name, value.trim()])
    );

    if (
      !fields.customerName ||
      !/^\d{10}$/.test(fields.phone) ||
      !SERVICES.includes(fields.problemType) ||
      !fields.preferredDate ||
      fields.preferredDate < today() ||
      !fields.address ||
      !fields.description
    ) {
      setError("Enter all details, a 10-digit mobile number, and a valid date.");
      return;
    }

    setError("");
    setSaving(true);

    try {
      await onBook({
        ...fields,
        source: "Online",
        status: "Waiting Queue",
        location: fields.address,
        technician: "",
        createdDate: new Date().toISOString(),
      });
    } catch {
      setError("Could not save your request. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="ws-card ws-form" onSubmit={submit}>
      <div>
        <h1>Register Complaint</h1>
        <p className="ws-muted">
          Your preferred visit date will be reviewed after the request is assigned.
        </p>
      </div>

      <div className="ws-form-grid">
        <label>
          Full name
          <input
            name="customerName"
            defaultValue={customer.name}
            autoComplete="name"
            maxLength={100}
            required
          />
        </label>
        <label>
          Mobile number
          <input
            name="phone"
            type="tel"
            inputMode="numeric"
            autoComplete="tel-national"
            defaultValue={customer.phone}
            pattern="[0-9]{10}"
            maxLength={10}
            required
          />
        </label>
        <label>
          Service type
          <select name="problemType" defaultValue="" required>
            <option value="" disabled>Select a service</option>
            {SERVICES.map((service) => <option key={service}>{service}</option>)}
          </select>
        </label>
        <label>
          Preferred date
          <input name="preferredDate" type="date" min={today()} required />
        </label>
      </div>

      <label>
        Service address
        <textarea name="address" autoComplete="street-address" rows={2} maxLength={300} required />
      </label>
      <label>
        Describe the problem
        <textarea name="description" rows={4} maxLength={1000} required />
      </label>

      {error && <p role="alert">{error}</p>}
      <button className="ws-primary" type="submit" disabled={saving}>
        {saving ? "Submitting…" : "Submit Service Request"}
      </button>
    </form>
  );
}

function TicketList({ items, selectedId, onSelect, tracking }) {
  const ticket = items.find((item) => item.ticketId === selectedId) ?? items[0];

  return (
    <section className="ws-card">
      <h1>{tracking ? "Track Request" : "Service History"}</h1>

      {ticket ? (
        <>
          <label className="ws-ticket-picker">
            Select ticket
            <select value={ticket.ticketId} onChange={(event) => onSelect(event.target.value)}>
              {items.map((item) => (
                <option key={item.ticketId} value={item.ticketId}>
                  {item.ticketId} · {item.problemType}
                </option>
              ))}
            </select>
          </label>

          <div className="ws-ticket-details">
            <h2>{ticket.problemType}</h2>
            <p><strong>Ticket ID:</strong> {ticket.ticketId}</p>
            <p><strong>Status:</strong> <StatusBadge status={ticket.status} /></p>
            {formatDate(ticket.confirmedDate) ? (
              <p>
                <strong>Confirmed visit:</strong> {formatDate(ticket.confirmedDate)}
                {ticket.confirmedTime && <> · {ticket.confirmedTime}</>}
              </p>
            ) : (
              <p><strong>Preferred date:</strong> {formatDate(ticket.preferredDate) || "Pending"}</p>
            )}
            <p><strong>Technician:</strong> {ticket.technician || "Awaiting assignment"}</p>
            {ticket.address && <p><strong>Service address:</strong> {ticket.address}</p>}
            {ticket.description && <p><strong>Reported issue:</strong> {ticket.description}</p>}
          </div>

          {tracking && <VisitProgress status={ticket.status} />}
        </>
      ) : (
        <p className="ws-muted">
          {tracking
            ? "No active requests. Select Register Complaint to get started."
            : "Completed and cancelled requests will appear here."}
        </p>
      )}
    </section>
  );
}

export default function CustomerDashboard({
  initialPage = "signin",
  tickets,
  onCreateTicket,
}) {
  const { state } = useLocation();
  const navigate = useNavigate();
  const loginCustomer =
    initialPage === "register" ? null : state?.customerProfile ?? null;

  const [page, setPage] = useState(() => loginCustomer ? "dashboard" : initialPage);
  const [customer, setCustomer] = useState(() => loginCustomer);
  const [registered, setRegistered] = useState(null);
  const [demoTickets, setDemoTickets] = useState(() =>
    loginCustomer ? readTickets(loginCustomer.email) : []
  );
  const [tab, setTab] = useState("overview");
  const [selectedId, setSelectedId] = useState("");
  const [notice, setNotice] = useState("");

  const connected = Array.isArray(tickets) && typeof onCreateTicket === "function";
  const requests = connected ? tickets : demoTickets;
  const active = requests.filter((ticket) => !isClosed(ticket));
  const history = requests.filter(isClosed);

  function openPage(nextPage) {
    setNotice("");
    setPage(nextPage);
    window.scrollTo(0, 0);
  }

  function openTab(nextTab) {
    setTab(nextTab);
    openPage("dashboard");
  }

  function viewTicket(ticket) {
    setSelectedId(ticket.ticketId);
    openTab(isClosed(ticket) ? "history" : "track");
  }

  function register(profile) {
    setRegistered(profile);
    openPage("signin");
    setNotice("Demo account created. Sign in with the email you just entered.");
  }

  function signIn(profile) {
    setCustomer(profile);
    setDemoTickets(readTickets(profile.email));
    setSelectedId("");
    openTab("overview");
  }

  function signOut() {
    setCustomer(null);
    setDemoTickets([]);
    setSelectedId("");

    if (loginCustomer) {
      navigate("/", { replace: true });
      return;
    }

    openPage("signin");
  }

  async function book(request) {
    let saved;

    if (connected) {
      saved = await onCreateTicket(request);
      if (!saved?.ticketId) throw new Error("The saved ticket has no ID.");
    } else {
      const id = crypto.randomUUID().slice(0, 8).toUpperCase();
      saved = { ...request, ticketId: `WS-DEMO-${id}` };

      const updated = [saved, ...readTickets(customer.email)];
      localStorage.setItem(`${STORAGE_KEY}:${customer.email}`, JSON.stringify(updated));
      setDemoTickets(updated);
    }

    viewTicket(saved);
    setNotice(`Request submitted. Your ticket ID is ${saved.ticketId}.`);
  }

  return (
    <div className="ws-wide-portal">
      {customer && (
        <PortalHeader
          page={page}
          tab={tab}
          onTab={openTab}
          onProfile={() => openPage("profile")}
          onSignOut={signOut}
        />
      )}

      <main className="ws-wide-inner ws-main">
        {!customer ? (
          <AccountForm
            key={page}
            page={page}
            registered={registered}
            notice={notice}
            onRegister={register}
            onSignIn={signIn}
            onPage={openPage}
          />
        ) : page === "profile" ? (
          <section className="ws-card ws-account-card">
            <h1>My Profile</h1>
            <p><strong>Name:</strong> {customer.name}</p>
            <p><strong>Email:</strong> {customer.email}</p>
            <p><strong>Mobile:</strong> {customer.phone || "Not provided"}</p>
            <button type="button" onClick={() => openTab("overview")}>
              Back to Overview
            </button>
          </section>
        ) : (
          <>
            {notice && <p className="ws-notice" role="status">{notice}</p>}

            {tab === "overview" ? (
              <Overview
                customer={customer}
                requests={requests}
                active={active}
                onTab={openTab}
                onView={viewTicket}
              />
            ) : tab === "book" ? (
              <ComplaintForm customer={customer} onBook={book} />
            ) : (
              <TicketList
                items={tab === "track" ? active : history}
                selectedId={selectedId}
                onSelect={setSelectedId}
                tracking={tab === "track"}
              />
            )}
          </>
        )}
      </main>

      {customer && page === "dashboard" && <PortalFooter />}
    </div>
  );
}