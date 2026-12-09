import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Camera,
  ClipboardList,
  History,
  MessageCircle,
  Plus,
  Route,
  Wrench,
} from "lucide-react";

const STORAGE_KEY = "worksync.customer.portal.v1";

const DEMO_CUSTOMER = {
  name: "Demo Customer",
  email: "customer@example.com",
  phone: "",
};

const SERVICES = [
  "Electrical",
  "Plumbing",
  "AC Service",
  "Appliance Repair",
  "Other",
];

const TABS = [
  ["overview", "Overview"],
  ["track", "Track Request"],
  ["history", "Service History"],
];

const STATUS_STEPS = [
  ["Waiting Queue", "Request received"],
  ["Assigned", "Technician assigned"],
  ["En Route", "Technician on the way"],
  ["Arrived", "Technician arrived"],
  ["In Progress", "Service in progress"],
  ["Completed", "Service completed"],
];

const SERVICE_STEPS = [
  {
    icon: ClipboardList,
    title: "Register your complaint",
    description: "Tell us what needs attention, your service address, and your preferred date.",
  },
  {
    icon: Route,
    title: "We coordinate your visit",
    description: "The service team reviews your request and assigns a technician.",
  },
  {
    icon: Wrench,
    title: "Follow the work",
    description: "Track your visit and find completed requests in Service History.",
  },
];

const supportNumber = (import.meta.env.VITE_WORKSYNC_WHATSAPP ?? "")
  .trim()
  .replace(/^\+/, "")
  .replace(/\s/g, "");

const instagramUsername = (import.meta.env.VITE_WORKSYNC_INSTAGRAM ?? "")
  .trim()
  .replace(/^@/, "");

const supportMessage = encodeURIComponent(
  "Hi WorkSync, I need help with a service request."
);

const whatsappUrl = /^\d{8,15}$/.test(supportNumber)
  ? `https://wa.me/${supportNumber}?text=${supportMessage}`
  : "";

const instagramUrl = /^[a-zA-Z0-9._]{1,30}$/.test(instagramUsername)
  ? `https://www.instagram.com/${instagramUsername}/`
  : "";

function localDate() {
  const date = new Date();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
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
  return ["Completed", "Cancelled"].includes(ticket.status);
}

function PortalHeader({ tab, page, onTab, onProfile, onSignOut }) {
  return (
    <header className="ws-portal-header">
      <button className="ws-portal-brand" type="button" onClick={() => onTab("overview")}>
        <span className="ws-portal-logo" aria-hidden="true">W</span>
        <strong>WorkSync<small>Customer Portal</small></strong>
      </button>

      <nav className="ws-portal-nav" aria-label="Customer navigation">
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

      <div className="ws-portal-actions">
        <button
          className="ws-primary"
          type="button"
          aria-current={page === "dashboard" && tab === "book" ? "page" : undefined}
          onClick={() => onTab("book")}
        >
          <Plus size={17} aria-hidden="true" /> Register Complaint
        </button>

        <details className="ws-portal-account-menu" key={`${page}-${tab}`}>
          <summary>Account</summary>
          <div>
            <button type="button" onClick={onProfile}>My Profile</button>
            <button type="button" onClick={onSignOut}>Sign Out</button>
          </div>
        </details>
      </div>
    </header>
  );
}

function CustomerOverview({ customer, total, completed, pending, onTab }) {
  return (
    <div className="ws-overview">
      <section className="ws-card ws-overview-hero">
        <div>
          <p className="ws-welcome">Welcome, {customer.name}</p>
          <h1>Service starts here.</h1>
          <p className="ws-muted">
            WorkSync brings service requests, technician visits, and service
            history into one place. Explore how it works or check a request
            you’ve already raised.
          </p>
          <button className="ws-overview-track" type="button" onClick={() => onTab("track")}>
            Track a request <ArrowRight size={17} aria-hidden="true" />
          </button>
        </div>

        {(whatsappUrl || instagramUrl) && (
          <aside className="ws-contact" aria-label="WorkSync contact links">
            <h2>Connect with WorkSync</h2>
            <div className="ws-socials">
              {whatsappUrl && (
                <a
                  className="ws-whatsapp"
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Chat with WorkSync on WhatsApp"
                  title="WhatsApp Support"
                >
                  <MessageCircle size={22} aria-hidden="true" />
                </a>
              )}

              {instagramUrl && (
                <a
                  className="ws-instagram"
                  href={instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="WorkSync on Instagram"
                  title="Instagram"
                >
                  <Camera size={22} aria-hidden="true" />
                </a>
              )}
            </div>
          </aside>
        )}
      </section>

      <section className="ws-card">
        <h2>How WorkSync works</h2>
        <ol className="ws-overview-steps">
          {SERVICE_STEPS.map(({ icon: Icon, title, description }) => (
            <li key={title}>
              <Icon size={22} aria-hidden="true" />
              <h3>{title}</h3>
              <p>{description}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="ws-card">
        <div className="ws-summary-heading">
          <div>
            <h2>Your service activity</h2>
            <p className="ws-muted">Request totals for your account.</p>
          </div>
          <button type="button" onClick={() => onTab("history")}>
            <History size={17} aria-hidden="true" /> Service History
          </button>
        </div>

        <dl className="ws-metrics">
          <div><dt>My Requests</dt><dd>{total}</dd></div>
          <div><dt>Completed Requests</dt><dd>{completed}</dd></div>
          <div><dt>Pending Requests</dt><dd>{pending}</dd></div>
        </dl>
      </section>
    </div>
  );
}

function CustomerFooter() {
  return (
    <footer className="ws-portal-footer">
      <div>
        <strong>WorkSync</strong>
        <p>Customer Service Portal</p>
      </div>

      {whatsappUrl && (
        <div>
          <p>Support number</p>
          <a href={`tel:+${supportNumber}`}>+{supportNumber}</a>
        </div>
      )}

      <p>© {new Date().getFullYear()} WorkSync.</p>
    </footer>
  );
}

function AccountForm({ page, profile, notice, onRegister, onSignIn, onPage }) {
  const [error, setError] = useState("");
  const registering = page === "register";

  function handleSubmit(event) {
    event.preventDefault();
    setError("");

    const form = new FormData(event.currentTarget);
    const email = String(form.get("email")).trim().toLowerCase();

    if (!registering) {
      if (profile?.email !== email) {
        setError("Use the email from your demo registration or open the demo dashboard.");
        return;
      }

      onSignIn(profile);
      return;
    }

    const name = String(form.get("name")).trim();
    const phone = String(form.get("phone")).trim();
    const password = String(form.get("password"));

    if (!name || !/^\d{10}$/.test(phone)) {
      setError("Enter your name and a 10-digit mobile number.");
      return;
    }

    if (password.length < 8 || password !== form.get("confirmPassword")) {
      setError("Use at least 8 characters and enter the same password twice.");
      return;
    }

    onRegister({ name, phone, email });
  }

  return (
    <section className="ws-card ws-account-card">
      <h1>{registering ? "Create an Account" : "Customer Sign In"}</h1>
      <p className="ws-muted">
        Frontend demo. Password fields demonstrate form validation.
        Passwords are never saved or verified.
      </p>

      {notice && <p className="ws-notice" role="status">{notice}</p>}

      <form className="ws-form" onSubmit={handleSubmit}>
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
            defaultValue={registering ? "" : profile?.email ?? ""}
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

      <div className="ws-account-actions">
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

  async function handleSubmit(event) {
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
      fields.preferredDate < localDate() ||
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
    <form className="ws-card ws-form" onSubmit={handleSubmit}>
      <div>
        <h1>Register Complaint</h1>
        <p className="ws-muted">
          Your preferred date will be reviewed after the request is assigned.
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
          <input name="preferredDate" type="date" min={localDate()} required />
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
  const currentStep = STATUS_STEPS.findIndex(([status]) => status === ticket?.status);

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

          <div className="ws-ticket">
            <h2>{ticket.problemType}</h2>
            <p><strong>Ticket ID:</strong> {ticket.ticketId}</p>
            <p><strong>Status:</strong> {ticket.status}</p>
            <p><strong>Preferred date:</strong> {ticket.preferredDate || "Pending"}</p>
            <p><strong>Technician:</strong> {ticket.technician || "Awaiting assignment"}</p>
          </div>

          {tracking && (
            <ol className="ws-progress">
              {STATUS_STEPS.map(([status, label], index) => (
                <li
                  key={status}
                  aria-current={index === currentStep ? "step" : undefined}
                  data-reached={index <= currentStep}
                >
                  {label}
                </li>
              ))}
            </ol>
          )}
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
  const completed = history.filter((ticket) => ticket.status === "Completed").length;

  function openPage(nextPage) {
    setNotice("");
    setPage(nextPage);
    window.scrollTo(0, 0);
  }

  function openTab(nextTab) {
    setTab(nextTab);
    openPage("dashboard");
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
    let ticket;

    if (connected) {
      ticket = await onCreateTicket(request);
      if (!ticket?.ticketId) throw new Error("The saved ticket has no ID.");
    } else {
      const id = crypto.randomUUID().slice(0, 8).toUpperCase();
      ticket = { ...request, ticketId: `WS-DEMO-${id}` };
      const updated = [ticket, ...readTickets(customer.email)];

      localStorage.setItem(`${STORAGE_KEY}:${customer.email}`, JSON.stringify(updated));
      setDemoTickets(updated);
    }

    openTab("track");
    setSelectedId(ticket.ticketId);
    setNotice(`Request submitted. Your ticket ID is ${ticket.ticketId}.`);
  }

  return (
    <div className="ws-customer-shell">
      <div className="ws-customer">
        {customer && (
          <PortalHeader
            tab={tab}
            page={page}
            onTab={openTab}
            onProfile={() => openPage("profile")}
            onSignOut={signOut}
          />
        )}

        <main>
          {!customer ? (
            <AccountForm
              key={page}
              page={page}
              profile={registered}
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
                <CustomerOverview
                  customer={customer}
                  total={requests.length}
                  completed={completed}
                  pending={active.length}
                  onTab={openTab}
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

        {customer && page === "dashboard" && <CustomerFooter />}
      </div>
    </div>
  );
}