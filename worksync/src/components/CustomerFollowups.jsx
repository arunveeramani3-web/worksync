import { useState, useEffect } from "react";

import {
  PhoneCall,
  Clock,
  CheckCircle,
  ClipboardList,
  CalendarDays,
  Plus,
  Eye,
  RefreshCw,
  Users,
  Repeat,
  ClipboardPlus,
  UserRound,
  MessageSquare
} from "lucide-react";

const reasons = [
  "Customer Callback",
  "Service Satisfaction",
  "Unresolved Complaint",
  "Repeat Complaint",
  "Inactive Customer",
  "Negative Feedback",
  "Service Renewal",
  "General Enquiry"
];

const outcomes = [
  "Satisfied",
  "Not Satisfied",
  "Customer Not Reachable",
  "Issue Unresolved",
  "Information Provided",
  "Callback Requested",
  "New Complaint Reported"
];

const emptyForm = {
  customerId: "",
  complaintId: "",
  reason: "Customer Callback",
  dueAt: "",
  notes: ""
};

const emptyCompletion = {
  outcome: "",
  response: "",
  nextDueAt: ""
};

/* ==========================================
   HELPER FUNCTIONS
========================================== */

function getStatus(item, now) {

  if (item.status === "Completed") {
    return "Completed";
  }

  return new Date(item.dueAt).getTime() <= now
    ? "Missed"
    : "Pending";

}

function formatDateTime(value) {

  if (!value) return "—";

  return new Date(value).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short"
  });

}

function parseServiceDate(value) {

  if (!value) return NaN;

  const parts = value.split("/");

  if (parts.length === 3) {

    const [day, month, year] = parts.map(Number);

    return new Date(
      year,
      month - 1,
      day
    ).getTime();

  }

  return new Date(value).getTime();

}

function nextFollowupId(records) {

  const number = Math.max(
    1000,
    ...records.map(
      (item) => Number(item.id.split("-")[1])
    )
  ) + 1;

  return `FU-${number}`;

}

/* ==========================================
   MAIN COMPONENT
========================================== */

function CustomerFollowups({
  customers,
  complaints,
  followups,
  setFollowups,
  Modal,
  onNewComplaint,
  onOpenComplaint,
  filters,
  setFilters
}) {

  const [modal, setModal] = useState(null);

  const [form, setForm] = useState({
    ...emptyForm
  });

  const [completion, setCompletion] = useState({
    ...emptyCompletion
  });

  const [message, setMessage] = useState("");

  const [error, setError] = useState("");

  const [now, setNow] = useState(Date.now());

  /* UPDATE OVERDUE STATUS */

  useEffect(() => {

    const timer = setInterval(() => {
      setNow(Date.now());
    }, 30000);

    return () => clearInterval(timer);

  }, []);

  /* ==========================================
     CUSTOMER AND COMPLAINT LOOKUP
  ========================================== */

  function getCustomer(id) {

    return customers.find(
      (item) => item.id === id
    );

  }

  const customerComplaints = complaints.filter(
    (item) => item.customerId === form.customerId
  );

  const selectedFollowup = followups.find(
    (item) => item.id === modal?.id
  );

  const selectedCustomer = getCustomer(
    selectedFollowup?.customerId
  );

  /* ==========================================
     STATISTICS
  ========================================== */

  const pending = followups.filter(
    (item) => getStatus(item, now) === "Pending"
  ).length;

  const missed = followups.filter(
    (item) => getStatus(item, now) === "Missed"
  ).length;

  const completed = followups.filter(
    (item) => item.status === "Completed"
  ).length;

  const stats = [
    {
      title: "Total Follow-ups",
      value: followups.length,
      icon: ClipboardList,
      color: "blue",
      status: "All"
    },
    {
      title: "Pending Callbacks",
      value: pending,
      icon: PhoneCall,
      color: "orange",
      status: "Pending"
    },
    {
      title: "Missed Follow-ups",
      value: missed,
      icon: Clock,
      color: "red",
      status: "Missed"
    },
    {
      title: "Completed",
      value: completed,
      icon: CheckCircle,
      color: "green",
      status: "Completed"
    }
  ];

  /* ==========================================
     REPEAT COMPLAINT CUSTOMERS

     Same service category reported more than
     once within the last 30 calendar days.
  ========================================== */

  const dayMs = 24 * 60 * 60 * 1000;

  const repeatCustomers = customers.filter(
    (customer) => {

      const categoryCounts = {};

      complaints
        .filter((item) => {

          const date = parseServiceDate(item.date);

          return (
            item.customerId === customer.id &&
            Number.isFinite(date) &&
            date <= now &&
            now - date <= 30 * dayMs
          );

        })
        .forEach((item) => {

          categoryCounts[item.category] =
            (categoryCounts[item.category] || 0) + 1;

        });

      return Object.values(categoryCounts).some(
        (count) => count >= 2
      );

    }
  );

  /* ==========================================
     INACTIVE CUSTOMERS

     No new service request for 60 days.
  ========================================== */

  const inactiveCustomers = customers.filter(
    (customer) => {

      const dates = [
        parseServiceDate(customer.registeredDate),

        ...complaints
          .filter(
            (item) => item.customerId === customer.id
          )
          .map(
            (item) => parseServiceDate(item.date)
          )
      ].filter(Number.isFinite);

      if (dates.length === 0) return false;

      const lastActivity = Math.max(...dates);

      return now - lastActivity >= 60 * dayMs;

    }
  );

  /* ==========================================
     FOLLOW-UP FILTERS
  ========================================== */

  const filteredFollowups = followups
    .filter((item) => {

      const customer = getCustomer(item.customerId);

      const matchesSearch = [
        item.id,
        item.complaintId,
        item.reason,
        item.outcome,
        customer?.name,
        customer?.phone,
        customer?.id
      ].some((value) =>
        String(value || "")
          .toLowerCase()
          .includes(
            filters.search.toLowerCase().trim()
          )
      );

      const matchesStatus =
        filters.status === "All" ||
        getStatus(item, now) === filters.status;

      return matchesSearch && matchesStatus;

    })
    .sort((a, b) => {

      const aCompleted = a.status === "Completed";
      const bCompleted = b.status === "Completed";

      if (aCompleted !== bCompleted) {
        return aCompleted ? 1 : -1;
      }

      return new Date(a.dueAt) - new Date(b.dueAt);

    });

  /* ==========================================
     OPEN SCHEDULE FORM
  ========================================== */

  function openSchedule(
    customerId = "",
    reason = "Customer Callback",
    complaintId = ""
  ) {

    setForm({
      ...emptyForm,
      customerId,
      complaintId,
      reason
    });

    setMessage("");
    setError("");

    setModal({ type: "schedule" });

  }

  /* ==========================================
     CLOSE MODAL
  ========================================== */

  function closeModal() {

    setError("");

    if (modal?.type === "complete") {

      setModal({
        type: "view",
        id: modal.id
      });

      return;

    }

    setModal(null);

    setForm({ ...emptyForm });

    setCompletion({ ...emptyCompletion });

  }

  /* ==========================================
     SCHEDULE FOLLOW-UP
  ========================================== */

  function scheduleFollowup(event) {

    event.preventDefault();

    const customer = getCustomer(form.customerId);

    if (!customer) {

      setError("Please select a valid customer.");

      return;

    }

    if (
      form.complaintId &&
      !complaints.some(
        (item) =>
          item.id === form.complaintId &&
          item.customerId === form.customerId
      )
    ) {

      setError("Invalid complaint selection.");

      return;

    }

    const due = new Date(form.dueAt).getTime();

    if (
      !Number.isFinite(due) ||
      due <= Date.now()
    ) {

      setError(
        "Select a future follow-up date and time."
      );

      return;

    }

    if (!form.notes.trim()) {

      setError("Enter the follow-up reason or notes.");

      return;

    }

    const createdAt = new Date().toISOString();

    setFollowups((previous) => [

      {
        ...form,

        id: nextFollowupId(previous),

        notes: form.notes.trim(),

        status: "Pending",

        createdAt,

        outcome: "",
        response: "",
        completedAt: "",
        nextFollowupId: "",
        previousFollowupId: ""
      },

      ...previous

    ]);

    setFilters({
      search: "",
      status: "All"
    });

    setMessage("Follow-up scheduled successfully.");

    setNow(Date.now());

    closeModal();

  }

  /* ==========================================
     VIEW FOLLOW-UP
  ========================================== */

  function openView(item) {

    setError("");

    setModal({
      type: "view",
      id: item.id
    });

  }

  /* ==========================================
     OPEN CALL OUTCOME FORM
  ========================================== */

  function openCompletion(item) {

    setCompletion({ ...emptyCompletion });

    setError("");

    setModal({
      type: "complete",
      id: item.id
    });

  }

  /* ==========================================
     COMPLETE FOLLOW-UP
  ========================================== */

  function completeFollowup(event) {

    event.preventDefault();

    if (
      !selectedFollowup ||
      selectedFollowup.status === "Completed"
    ) {

      setError("This follow-up is already completed.");

      return;

    }

    if (
      !completion.outcome ||
      !completion.response.trim()
    ) {

      setError(
        "Select the call outcome and enter customer feedback."
      );

      return;

    }

    const callbackRequired = [
      "Customer Not Reachable",
      "Callback Requested"
    ].includes(completion.outcome);

    if (callbackRequired && !completion.nextDueAt) {

      setError("Please schedule the next callback.");

      return;

    }

    if (completion.nextDueAt) {

      const due = new Date(
        completion.nextDueAt
      ).getTime();

      if (
        !Number.isFinite(due) ||
        due <= Date.now()
      ) {

        setError(
          "Next callback must be scheduled in the future."
        );

        return;

      }

    }

    const completedAt = new Date().toISOString();

    setFollowups((previous) => {

      const current = previous.find(
        (item) => item.id === selectedFollowup.id
      );

      if (!current || current.status === "Completed") {
        return previous;
      }

      const nextId = completion.nextDueAt
        ? nextFollowupId(previous)
        : "";

      const updatedRecords = previous.map((item) =>

        item.id === selectedFollowup.id

          ? {
              ...item,
              status: "Completed",
              outcome: completion.outcome,
              response: completion.response.trim(),
              completedAt,
              nextFollowupId: nextId
            }

          : item

      );

      if (!nextId) {
        return updatedRecords;
      }

      const nextRecord = {

        id: nextId,

        customerId: current.customerId,

        complaintId: current.complaintId,

        reason: "Customer Callback",

        dueAt: completion.nextDueAt,

        notes:
          `Follow-up from ${current.id}: ` +
          completion.response.trim(),

        status: "Pending",

        createdAt: completedAt,

        outcome: "",
        response: "",
        completedAt: "",
        nextFollowupId: "",

        previousFollowupId: current.id

      };

      return [
        nextRecord,
        ...updatedRecords
      ];

    });

    setMessage(
      completion.nextDueAt
        ? "Follow-up completed. Next callback scheduled."
        : "Follow-up completed successfully."
    );

    setError("");

    setNow(Date.now());

    setModal(null);

    setCompletion({ ...emptyCompletion });

  }

  /* ==========================================
     REGISTER COMPLAINT DURING FOLLOW-UP
  ========================================== */

  function registerFromFollowup(item) {

    const customer = getCustomer(item.customerId);

    if (!customer) return;

    setModal(null);

    onNewComplaint(customer, {

      followupId: item.id,

      relatedComplaintId: item.complaintId || ""

    });

  }

  /* ==========================================
     STATUS LABEL
  ========================================== */

  function renderStatus(item) {

    const status = getStatus(item, now);

    return (

      <span
        className={`fu-status fu-${status.toLowerCase()}`}
      >
        {status}
      </span>

    );

  }

  /* ==========================================
     RETENTION CUSTOMER TABLE
  ========================================== */

  function renderRetention(
    title,
    description,
    records,
    reason
  ) {

    return (

      <section className="cc-panel fu-retention-card">

        <div className="fu-retention-heading">

          <div>

            <h3>{title}</h3>

            <p className="cc-description">
              {description}
            </p>

          </div>

          <strong>{records.length}</strong>

        </div>

        {records.length === 0 ? (

          <p className="fu-empty">
            No matching customers.
          </p>

        ) : (

          <div className="cc-table-wrapper">

            <table className="cc-table">

              <thead>

                <tr>
                  <th>Customer</th>
                  <th>Mobile</th>
                  <th>Action</th>
                </tr>

              </thead>

              <tbody>

                {records.map((customer) => (

                  <tr key={customer.id}>

                    <td>{customer.name}</td>

                    <td>{customer.phone}</td>

                    <td>

                      <button
                        type="button"
                        className="cc-view-btn"
                        onClick={() =>
                          openSchedule(
                            customer.id,
                            reason
                          )
                        }
                      >

                        <CalendarDays size={15} />

                        Schedule

                      </button>

                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

        )}

      </section>

    );

  }

  /* ==========================================
     MAIN UI
  ========================================== */

  return (

    <div className="fu-page">

      {/* HEADER */}

      <section className="cc-panel fu-header">

        <div>

          <div className="fu-heading">

            <PhoneCall size={25} />

            <h2>Customer Follow-up Management</h2>

          </div>

          <p className="cc-description">

            Manage customer callbacks, service feedback
            and customer retention.

          </p>

        </div>

        <div className="fu-header-actions">

          <button
            type="button"
            className="cc-secondary-btn"
            onClick={onOpenComplaint}
          >

            <ClipboardPlus size={18} />

            New Complaint

          </button>

          <button
            type="button"
            className="cc-primary-btn"
            onClick={() => openSchedule()}
          >

            <Plus size={18} />

            Schedule Follow-up

          </button>

        </div>

      </section>

      {message && (

        <div className="fu-message" role="status">

          <CheckCircle size={19} />

          {message}

        </div>

      )}

      {/* STATISTICS */}

      <div className="fu-stats">

        {stats.map((item) => (

          <button
            type="button"
            className={`cc-stat-card ${
              filters.status === item.status
                ? "fu-stat-selected"
                : ""
            }`}
            key={item.title}
            onClick={() =>
              setFilters({
                search: "",
                status: item.status
              })
            }
          >

            <div className="cc-stat-top">

              <span>{item.title}</span>

              <div
                className={`cc-stat-icon ${item.color}`}
              >

                <item.icon size={22} />

              </div>

            </div>

            <h2>{item.value}</h2>

            <div className="cc-stat-bottom">

              View Details

            </div>

          </button>

        ))}

      </div>

      {/* CUSTOMER RETENTION */}

      <div className="fu-retention-grid">

        {renderRetention(
          "Repeat Complaint Customers",
          "Same service category reported at least twice within 30 days.",
          repeatCustomers,
          "Repeat Complaint"
        )}

        {renderRetention(
          "Inactive Customers",
          "No new service request for at least 60 days.",
          inactiveCustomers,
          "Inactive Customer"
        )}

      </div>

      {/* FOLLOW-UP RECORDS */}

      <section className="cc-panel">

        <div className="cc-panel-header">

          <div>

            <h3>Follow-up Records</h3>

            <p className="cc-description">

              Scheduled callbacks and customer interaction
              history.

            </p>

          </div>

          <span className="fu-record-count">

            {filteredFollowups.length} Records

          </span>

        </div>

        <div className="fu-filters">

          <input
            placeholder="Search customer, mobile, follow-up ID..."
            aria-label="Search follow-ups"
            value={filters.search}
            onChange={(event) =>
              setFilters({
                ...filters,
                search: event.target.value
              })
            }
          />

          <select
            aria-label="Follow-up status"
            value={filters.status}
            onChange={(event) =>
              setFilters({
                ...filters,
                status: event.target.value
              })
            }
          >

            <option value="All">All Status</option>

            <option>Pending</option>

            <option>Missed</option>

            <option>Completed</option>

          </select>

          <button
            type="button"
            className="cc-secondary-btn"
            onClick={() =>
              setFilters({
                search: "",
                status: "All"
              })
            }
          >

            <RefreshCw size={16} />

            Reset

          </button>

        </div>

        <div className="cc-table-wrapper">

          <table className="cc-table fu-table">

            <thead>

              <tr>

                <th>Follow-up ID</th>
                <th>Customer</th>
                <th>Mobile</th>
                <th>Complaint ID</th>
                <th>Reason</th>
                <th>Scheduled Time</th>
                <th>Status</th>
                <th>Outcome</th>
                <th>Action</th>

              </tr>

            </thead>

            <tbody>

              {filteredFollowups.length === 0 && (

                <tr>

                  <td colSpan={9} className="cc-empty">

                    No follow-up records found.

                  </td>

                </tr>

              )}

              {filteredFollowups.map((item) => {

                const customer = getCustomer(
                  item.customerId
                );

                return (

                  <tr key={item.id}>

                    <td className="cc-ticket-id">

                      {item.id}

                    </td>

                    <td>{customer?.name || "—"}</td>

                    <td>{customer?.phone || "—"}</td>

                    <td>{item.complaintId || "—"}</td>

                    <td>{item.reason}</td>

                    <td>

                      {formatDateTime(item.dueAt)}

                    </td>

                    <td>{renderStatus(item)}</td>

                    <td>{item.outcome || "—"}</td>

                    <td>

                      <div className="fu-row-actions">

                        <button
                          type="button"
                          className="cc-view-btn"
                          onClick={() => openView(item)}
                        >

                          <Eye size={15} />

                          View

                        </button>

                        {item.status !== "Completed" && (

                          <button
                            type="button"
                            className="fu-complete-btn"
                            onClick={() =>
                              openCompletion(item)
                            }
                          >

                            <PhoneCall size={15} />

                            Record Call

                          </button>

                        )}

                        <button
                          type="button"
                          className="cc-secondary-btn"
                          disabled={!customer}
                          onClick={() =>
                            registerFromFollowup(item)
                          }
                        >

                          <ClipboardPlus size={15} />

                          New Complaint

                        </button>

                      </div>

                    </td>

                  </tr>

                );

              })}

            </tbody>

          </table>

        </div>

      </section>

      {/* =================================
          SCHEDULE FOLLOW-UP MODAL
      ================================= */}

      {modal?.type === "schedule" && (

        <Modal
          key="schedule"
          title="Schedule Customer Follow-up"
          subtitle="Create a customer callback"
          onClose={closeModal}
          footer={

            <button
              type="submit"
              form="fu-schedule-form"
              className="cc-primary-btn"
            >

              <CalendarDays size={17} />

              Schedule Follow-up

            </button>

          }
        >

          {error && (

            <p className="fu-error" role="alert">

              {error}

            </p>

          )}

          <form
            id="fu-schedule-form"
            onSubmit={scheduleFollowup}
          >

            <div className="cc-form-grid">

              <label className="cc-full-width">

                Select Customer *

                <select
                  required
                  value={form.customerId}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      customerId: event.target.value,
                      complaintId: ""
                    })
                  }
                >

                  <option value="">
                    Select customer
                  </option>

                  {customers.map((item) => (

                    <option
                      key={item.id}
                      value={item.id}
                    >

                      {item.name} - {item.phone}
                      {" "}({item.channel})

                    </option>

                  ))}

                </select>

              </label>

              <label className="cc-full-width">

                Related Complaint

                <select
                  value={form.complaintId}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      complaintId: event.target.value
                    })
                  }
                >

                  <option value="">
                    General customer follow-up
                  </option>

                  {customerComplaints.map((item) => (

                    <option
                      key={item.id}
                      value={item.id}
                    >

                      {item.id} - {item.subject}

                    </option>

                  ))}

                </select>

              </label>

              <label>

                Follow-up Type *

                <select
                  required
                  value={form.reason}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      reason: event.target.value
                    })
                  }
                >

                  {reasons.map((reason) => (

                    <option key={reason}>

                      {reason}

                    </option>

                  ))}

                </select>

              </label>

              <label>

                Follow-up Date & Time *

                <input
                  required
                  type="datetime-local"
                  value={form.dueAt}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      dueAt: event.target.value
                    })
                  }
                />

              </label>

              <label className="cc-full-width">

                Notes / Reason *

                <textarea
                  required
                  rows={4}
                  placeholder="Why should the customer be contacted?"
                  value={form.notes}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      notes: event.target.value
                    })
                  }
                />

              </label>

            </div>

          </form>

        </Modal>

      )}

      {/* =================================
          VIEW FOLLOW-UP MODAL
      ================================= */}

      {modal?.type === "view" && selectedFollowup && (

        <Modal
          key="view"
          title="Follow-up Details"
          subtitle={selectedFollowup.id}
          onClose={closeModal}
          footer={

            <>

              <button
                type="button"
                className="cc-secondary-btn"
                disabled={!selectedCustomer}
                onClick={() =>
                  registerFromFollowup(selectedFollowup)
                }
              >

                <ClipboardPlus size={17} />

                New Complaint

              </button>

              {selectedFollowup.status !== "Completed" && (

                <button
                  type="button"
                  className="cc-primary-btn"
                  onClick={() =>
                    openCompletion(selectedFollowup)
                  }
                >

                  <PhoneCall size={17} />

                  Record Call

                </button>

              )}

            </>

          }
        >

          <div className="cc-profile-summary">

            <div className="cc-customer-avatar">

              <UserRound size={28} />

            </div>

            <div>

              <h2>

                {selectedCustomer?.name || "Customer"}

              </h2>

              <p>

                {selectedCustomer?.phone}

              </p>

            </div>

          </div>

          <div className="cc-detail-grid">

            {[

              ["Customer ID", selectedFollowup.customerId],

              ["Registration Channel", selectedCustomer?.channel],

              ["Complaint ID", selectedFollowup.complaintId],

              ["Follow-up Reason", selectedFollowup.reason],

              ["Scheduled Time", formatDateTime(selectedFollowup.dueAt)],

              ["Status", getStatus(selectedFollowup, now)],

              ["Call Outcome", selectedFollowup.outcome],

              ["Completed At", formatDateTime(selectedFollowup.completedAt)],

              ["Previous Follow-up", selectedFollowup.previousFollowupId],

              ["Next Follow-up", selectedFollowup.nextFollowupId]

            ].map(([label, value]) => (

              <div key={label}>

                <label>{label}</label>

                <strong>{value || "—"}</strong>

              </div>

            ))}

          </div>

          <div className="cc-complaint-description">

            <h3>Follow-up Notes</h3>

            <p>{selectedFollowup.notes}</p>

          </div>

          {selectedFollowup.response && (

            <div className="cc-complaint-description">

              <h3>Customer Feedback</h3>

              <p>{selectedFollowup.response}</p>

            </div>

          )}

        </Modal>

      )}

      {/* =================================
          RECORD CALL OUTCOME MODAL
      ================================= */}

      {modal?.type === "complete" && selectedFollowup && (

        <Modal
          key="complete"
          title="Record Customer Call"
          subtitle={selectedFollowup.id}
          onClose={closeModal}
          footer={

            <button
              type="submit"
              form="fu-completion-form"
              className="cc-primary-btn"
            >

              <CheckCircle size={17} />

              Complete Follow-up

            </button>

          }
        >

          <div className="cc-profile-summary">

            <div className="cc-customer-avatar">

              <PhoneCall size={26} />

            </div>

            <div>

              <h2>{selectedCustomer?.name}</h2>

              <p>{selectedCustomer?.phone}</p>

            </div>

          </div>

          {error && (

            <p className="fu-error" role="alert">

              {error}

            </p>

          )}

          <form
            id="fu-completion-form"
            onSubmit={completeFollowup}
          >

            <div className="cc-form-grid">

              <label className="cc-full-width">

                Call Outcome *

                <select
                  required
                  value={completion.outcome}
                  onChange={(event) =>
                    setCompletion({
                      ...completion,
                      outcome: event.target.value
                    })
                  }
                >

                  <option value="">
                    Select customer response
                  </option>

                  {outcomes.map((outcome) => (

                    <option key={outcome}>

                      {outcome}

                    </option>

                  ))}

                </select>

              </label>

              <label className="cc-full-width">

                Customer Feedback *

                <textarea
                  required
                  rows={5}
                  placeholder="Record customer feedback or call result..."
                  value={completion.response}
                  onChange={(event) =>
                    setCompletion({
                      ...completion,
                      response: event.target.value
                    })
                  }
                />

              </label>

              <label className="cc-full-width">

                Next Callback Date & Time

                <input
                  type="datetime-local"
                  value={completion.nextDueAt}
                  required={[
                    "Customer Not Reachable",
                    "Callback Requested"
                  ].includes(completion.outcome)}
                  onChange={(event) =>
                    setCompletion({
                      ...completion,
                      nextDueAt: event.target.value
                    })
                  }
                />

              </label>

            </div>

          </form>

          <div className="fu-info">

            <MessageSquare size={19} />

            Recording a call does not automatically close,
            reopen or modify the original complaint.

            If a new issue is reported, complete this follow-up
            and use New Complaint.

          </div>

        </Modal>

      )}

    </div>

  );

}

export default CustomerFollowups;