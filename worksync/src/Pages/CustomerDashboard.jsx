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
  ShieldCheck, Headset, Star, Search, ChevronDown, CheckCircle,
} from "lucide-react";

const STORAGE_KEY = "worksync.customer.portal.v1";

const DEMO_CUSTOMER = {
  name: "Demo Customer",
  email: "customer@example.com",
  phone: "",
};

const TABS = [
  ["overview", "Home"],
  ["track", "Track Request"],
  ["history", "Service History"],
];

const SERVICE_CARDS = [
  ["Internet Services", "Internet Connectivity", "internet", "Reliable connectivity and internet maintenance."],
  ["Computer Services", "Hardware Issue", "computer", "Computer diagnosis, repair and hardware support."],
  ["CCTV Services", "CCTV Service", "cctv", "Security camera installation and maintenance."],
  ["Networking", "Network Failure", "network", "Router configuration and network support."],
  ["Electrical Services", "Electrical", "electrical", "Electrical inspection and maintenance."],
  ["Software Support", "Software Issue", "software", "Software installation and troubleshooting."]
];
const SERVICES = [...SERVICE_CARDS.map(item => item[1]), "Router Installation", "Plumbing", "AC Service", "Appliance Repair", "Other"];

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

const PROGRESS_STEPS = ["Received", "Assigned", "On the way", "Arrived", "In Progress", "Verification", "Completed"];
const STEP_BY_STATUS = { "Waiting Queue": 0, Unassigned: 0, Assigned: 1, Accepted: 1, "En Route": 2, "On the Way": 2, Arrived: 3, "In Progress": 4, Resolved: 5, Completed: 6, Closed: 6, Reopened: 0 };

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
  return ["Completed", "Closed", "Cancelled"].includes(ticket.status);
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
  const completed = ["Completed", "Closed"].includes(status);
  const tone = completed ? "complete" : status === "Cancelled" ? "cancelled" : status === "Resolved" ? "verification" : "active";

  return <span className="ws-status" data-tone={tone}>{status === "Resolved" ? "Awaiting Verification" : status || "Pending"}</span>;
}

function PortalHeader({ page, tab, onTab, onProfile, onSignOut }) {
  return (
    <header className="ws-wide-header">
      <div className="ws-header-layout">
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
            <summary><UserRound size={17} /> My Account <ChevronDown size={14} /></summary>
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

function SocialIcon({name, url, theme, children}) {
  const cls = `ws-social-icon ${theme}`;
  return url ? <a className={cls} href={url} target="_blank" rel="noopener noreferrer" aria-label={name}>{children}</a> : <button className={cls} type="button" disabled aria-label={`${name} not configured`}>{children}</button>;
}
function PortalFooter() {
  return <>
    <div className="ws-social-strip">
      <SocialIcon name="WhatsApp" url={whatsappUrl} theme="whatsapp"><svg width="27" height="27" viewBox="0 0 32 32" fill="currentColor" aria-hidden="true"><path d="M16 3a13 13 0 0 0-11.3 19.4L3 29l6.8-1.8A13 13 0 1 0 16 3zm0 23.7a10.7 10.7 0 0 1-5.5-1.5l-.5-.3-4 .9 1.1-3.9-.3-.5A10.7 10.7 0 1 1 16 26.7z"/><path d="M11 9c-2 0-3 2-3 4 0 5 6 11 11 11 2 0 4-2 4-4l-5-2-2 2c-3-1-5-3-6-6l2-2z"/></svg></SocialIcon>
      <SocialIcon name="Instagram" url={instagramUrl} theme="instagram"><Camera size={26}/></SocialIcon>
    </div>
    <footer className="ws-wide-footer">
      <div className="ws-footer-brand"><h2>WORKSYNC</h2><h3>REDEFINING PROFESSIONAL SERVICES</h3><p>WorkSync represents a vision of smarter, more connected and customer-focused service management. We bring people, technology and skilled professionals together to create a simpler service experience.</p><p>Our commitment to transparency, convenience and organized operations is the foundation of a better service experience.</p></div>
      <div className="ws-footer-contact"><span>Customer Service Enquiries</span>{whatsappUrl ? <a href={`tel:+${supportNumber}`}>+{supportNumber}</a> : <small>Support contact will be configured.</small>}</div>
      <div className="ws-footer-end"><span>© {new Date().getFullYear()} WorkSync. All rights reserved.</span><span>Designed for a better service experience.</span></div>
    </footer>
  </>;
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

const FAQS = [
 ["How do I register a service request?", "Click Register Complaint, choose your service, enter contact information and preferred date, and submit."],
 ["What services does WorkSync offer?", "Internet, computer, CCTV, networking, electrical and software support requests are featured."],
 ["How can I track my technician?", "Open Track Request and select your ticket. Live GPS updates require backend integration."],
 ["How is a technician assigned?", "The planned assignment workflow considers skills, availability, location and workload."],
 ["Can I choose my preferred service date?", "Yes. Select a date while registering your complaint. The appointment is subject to confirmation."],
 ["Can I reschedule my appointment?", "Contact Customer Care with your ticket ID to request another date."],
 ["Where can I view my completed services?", "Open Service History to view completed and cancelled requests."],
 ["How do I contact customer support?", "Use the configured WhatsApp or support contact at the bottom of the page."]
];
function FAQSection() {
 const [search, setSearch] = useState("");
 const [openFaq, setOpenFaq] = useState(0);
 const items = FAQS.map(([question,answer],index)=>({question,answer,index})).filter(item=>`${item.question} ${item.answer}`.toLowerCase().includes(search.trim().toLowerCase()));
 return <section className="ws-faq-section"><div className="ws-faq-heading"><h2>Frequently asked<br/>questions</h2><div className="ws-faq-search"><input type="search" aria-label="Search questions" placeholder="Looking for something?" value={search} onChange={e=>setSearch(e.target.value)}/><Search size={21}/></div></div><div className="ws-faq-tab">General</div><div className="ws-faq-list">{items.length===0 && <p>No matching questions found.</p>}{items.map(item=><article className="ws-faq-item" key={item.index}><button type="button" aria-expanded={openFaq===item.index} onClick={()=>setOpenFaq(old=>old===item.index?-1:item.index)}><span>{item.question}</span><ChevronDown className={openFaq===item.index?"expanded":""}/></button>{openFaq===item.index&&<div className="ws-faq-answer">{item.answer}</div>}</article>)}</div></section>;
}
function Overview({ customer, requests, active, onTab, onView, onBook }) {
 const latest = [...active].sort(newestFirst)[0];
 const recent = requests.filter(t=>t.ticketId!==latest?.ticketId).sort(newestFirst).slice(0,5);
 return <div className="ws-home">
  <section className="ws-hero"><div className="ws-hero-content"><span className="ws-eyebrow">REDEFINING PROFESSIONAL FIELD SERVICES</span><h1>Your problems.<br/>Our responsibility.</h1><p>Connecting people, technology and skilled professionals to create a simpler, smarter and more dependable service experience.</p><div className="ws-actions"><button className="ws-primary" type="button" onClick={()=>onBook()}>Register Complaint <ArrowRight size={19}/></button><button className="ws-light-button" type="button" onClick={()=>onTab("track")}>Track My Request</button></div></div><div className="ws-hero-bottom"><span>Professional Service Management</span><span>Transparent Service Tracking</span><span>Dedicated Customer Support</span></div></section>
  <section className="ws-customer-welcome"><div><span className="ws-section-label">YOUR WORKSYNC ACCOUNT</span><h2>Welcome, {customer.name}</h2><p>You have {active.length} active service request(s).</p></div><button type="button" onClick={()=>onTab("track")}>View My Requests <ArrowRight size={17}/></button></section>
  {latest && <div className="ws-active-wrapper"><ActiveRequest key={latest.ticketId} ticket={latest} onView={onView}/></div>}
  <section className="ws-about-section"><div className="ws-about-image"><div><ShieldCheck size={45}/><h3>Built around your needs.</h3><p>One platform. Multiple service solutions.</p></div></div><div className="ws-about-content"><span className="ws-section-label">ABOUT WORKSYNC</span><h2>More than a service.<br/>A better experience.</h2><p>At WorkSync, we believe that every customer deserves a professional, reliable and convenient service experience.</p><p>Our platform brings customer support, workforce coordination and field service management together in one connected environment.</p><p>Our vision is to simplify every stage of the service journey through transparency, responsibility and organized operations.</p><button className="ws-primary" type="button" onClick={()=>onBook()}>Experience WorkSync <ArrowRight size={18}/></button></div></section>
  <section className="ws-services-section"><div className="ws-editorial-heading"><h2>Our<br/>Services</h2><p>From everyday technical assistance to specialized maintenance, explore our service solutions and discover a convenient way to manage your technical needs.</p></div><div className="ws-photo-services">{SERVICE_CARDS.map(([name,type,image,description])=><article className={`ws-photo-service photo-${image}`} key={type}><div className="ws-photo-content"><h3>{name}</h3><p>{description}</p><button type="button" onClick={()=>onBook(type)}>Explore Service <ArrowRight size={17}/></button></div></article>)}</div></section>
  <section className="ws-testimonials"><div className="ws-centered-heading"><span className="ws-section-label">CUSTOMER EXPERIENCE</span><h2>Customer Testimonials</h2><p>Every service experience begins with trust.</p><small>Illustrative customer reviews — demonstration only.</small></div><div className="ws-testimonial-grid">{[["Demo Customer 01","Gandhipuram, Coimbatore","Internet Service","The booking process was simple and convenient. Being able to follow my service request made the experience much easier.","blue"],["Demo Customer 02","Peelamedu, Coimbatore","Computer Service","Having service appointments and previous records in one place is very useful. The platform is easy to navigate.","navy"]].map(([name,location,service,review,theme],i)=><div className="ws-review-pair" key={name}><article className={`ws-review-content ${theme}`}><span className="ws-review-quote">“</span><h3>{name}</h3><div className="ws-review-stars" aria-label="Sample five-star review">{[1,2,3,4,5].map(n=><Star key={n} size={16} fill="currentColor"/>)}</div><p>“{review}”</p><div className="ws-review-line"/><small>{service}</small><small>{location}</small></article><div className={`ws-review-image review-image-${i+1}`} role="img" aria-label={`${service} illustration`}/></div>)}</div></section>
  <section className="ws-process-section"><div className="ws-centered-heading"><span className="ws-section-label">OUR SERVICE PROCESS</span><h2>From Request to Resolution</h2><p>A simple and organized service journey.</p></div><div className="ws-process-grid">{[...WORKFLOW.slice(0,2),{icon:Route,title:"Track Your Service",text:"Follow your appointment and service progress."},{icon:CheckCircle,title:"Service Completion",text:"Review completed work and service records."}].map(({icon:Icon,title,text},i)=><article key={title}><span>{String(i+1).padStart(2,"0")}</span><Icon size={42}/><h3>{title}</h3><p>{text}</p></article>)}</div></section>
  {recent.length>0&&<section className="ws-recent-section"><div className="ws-card"><div className="ws-section-heading"><h2>Recent Service Requests</h2><button className="ws-text-action" type="button" onClick={()=>onTab("history")}>Service History <ArrowRight size={17}/></button></div><div className="ws-table-scroll"><table><thead><tr><th>Ticket ID</th><th>Service</th><th>Status</th></tr></thead><tbody>{recent.map(t=><tr key={t.ticketId}><td><button className="ws-text-action" type="button" onClick={()=>onView(t)}>{t.ticketId}</button></td><td>{t.problemType}</td><td><StatusBadge status={t.status}/></td></tr>)}</tbody></table></div></div></section>}
  <FAQSection/><section className="ws-final-cta"><div><h2>Let us take care of your next service.</h2><p>A better service experience begins with a simple request.</p></div><button className="ws-primary" type="button" onClick={()=>onBook()}>Register Complaint <ArrowRight size={18}/></button></section>
 </div>;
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

function ComplaintForm({ customer, onBook, selectedService, onCancel }) {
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
    <form className="ws-card ws-form ws-booking-form" onSubmit={submit}>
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
          <select name="problemType" defaultValue={selectedService || ""} required>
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
      <div className="ws-actions"><button type="button" onClick={onCancel} disabled={saving}>Cancel</button><button className="ws-primary" type="submit" disabled={saving}>{saving ? "Submitting…" : "Submit Service Request"}</button></div>
    </form>
  );
}

function TicketList({items, selectedId, onSelect, tracking, onBook}) {
 const sorted=[...items].sort(newestFirst);
 const ticket=sorted.find(t=>t.ticketId===selectedId)??sorted[0];
 return <section className="ws-card ws-ticket-page"><div className="ws-form-heading"><span className="ws-section-label">YOUR SERVICE WORKSPACE</span><h1>{tracking?"Track Request":"Service History"}</h1><p className="ws-muted">{tracking?"Follow your current service requests.":"Review your completed and cancelled services."}</p></div>
 {!ticket?<div className="ws-empty"><ClipboardList size={44}/><p>{tracking?"No active service requests.":"No completed service records available."}</p>{tracking&&<button className="ws-primary" type="button" onClick={()=>onBook()}>Register Complaint</button>}</div>:<><label className="ws-ticket-picker">Select Ticket<select value={ticket.ticketId} onChange={e=>onSelect(e.target.value)}>{sorted.map(t=><option key={t.ticketId} value={t.ticketId}>{t.ticketId} · {t.problemType}</option>)}</select></label><div className="ws-ticket-details"><div className="ws-section-heading"><h2>{ticket.problemType}</h2><StatusBadge status={ticket.status}/></div><div className="ws-ticket-detail-grid">{[["Ticket ID",ticket.ticketId],["Registered On",formatDate(ticket.createdDate)],["Preferred Date",formatDate(ticket.preferredDate)],["Confirmed Visit",[formatDate(ticket.confirmedDate),ticket.confirmedTime].filter(Boolean).join(" · ")],["Technician",ticket.technician||"Awaiting assignment"],["Service Address",ticket.address]].map(([label,value])=><div key={label}><small>{label}</small><strong>{value||"Pending"}</strong></div>)}</div>{ticket.description&&<div className="ws-issue-details"><h3>Reported Issue</h3><p>{ticket.description}</p></div>}</div>{tracking&&<div className="ws-tracking-section"><h2>Service Progress</h2><VisitProgress status={ticket.status}/><div className="ws-info"><Route size={22}/><span>Service status reflects available ticket records. Live GPS tracking requires backend integration.</span></div></div>}</>}
 </section>;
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
  const [selectedService, setSelectedService] = useState("");
  const [bookingKey, setBookingKey] = useState(0);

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

  function openBooking(service = "") {
    setSelectedService(service);
    setBookingKey(old=>old+1);
    openTab("book");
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
    <div className={`ws-wide-portal ${customer && page === "dashboard" && ["track", "history"].includes(tab) ? "ws-glass-view" : ""}`}>
      {customer && (
        <PortalHeader
          page={page}
          tab={tab}
          onTab={next => next === "book" ? openBooking() : openTab(next)}
          onProfile={() => openPage("profile")}
          onSignOut={signOut}
        />
      )}

      {customer && <div className="ws-demo-strip">WorkSync Customer Portal · Frontend Demo</div>}
      <main className={customer && page === "dashboard" && tab === "overview" ? "ws-main ws-home-main" : `ws-main ws-wide-inner ${!customer ? "ws-auth-main" : ""}`}>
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
            <div className="ws-account-brand"><UserRound size={32}/></div><h1>My Profile</h1>
            <div className="ws-profile-details">{[["Full Name",customer.name],["Email Address",customer.email],["Mobile Number",customer.phone||"Not provided"]].map(([label,value])=><div key={label}><small>{label}</small><strong>{value}</strong></div>)}</div>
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
                onBook={openBooking}
              />
            ) : tab === "book" ? (
              <ComplaintForm key={bookingKey} customer={customer} onBook={book} selectedService={selectedService} onCancel={()=>openTab("overview")} />
            ) : (
              <TicketList
                items={tab === "track" ? active : history}
                selectedId={selectedId}
                onSelect={setSelectedId}
                tracking={tab === "track"}
                onBook={openBooking}
              />
            )}
          </>
        )}
      </main>

      {customer && <PortalFooter />}
    </div>
  );
}