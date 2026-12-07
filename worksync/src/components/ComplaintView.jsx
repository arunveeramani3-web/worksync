
import {
  X,
  UserRound,
  MapPin,
  ClipboardList,
  CalendarDays,
  UserCheck,
  PhoneCall
} from "lucide-react";

function ComplaintView({ complaint, onClose }) {

  if (!complaint) return null;

  const showValue = (value) => value || "Not Provided";

  return (

    <div className="complaint-view-overlay">

      <div className="complaint-view-modal">

        {/* HEADER */}

        <div className="complaint-view-header">

          <div>
            <h2>Complaint Details</h2>
            <p>Ticket ID: {complaint.ticketId}</p>
          </div>

          <button
            type="button"
            className="complaint-view-close"
            onClick={onClose}
            aria-label="Close complaint details"
          >
            <X size={24} />
          </button>

        </div>


        {/* TICKET SUMMARY */}

        <div className="complaint-view-summary">

          <div>
            <span>Ticket ID</span>
            <strong>{complaint.ticketId}</strong>
          </div>

          <div>
            <span>Source</span>
            <strong>
              {complaint.source === "Phone"
                ? "Phone Call"
                : complaint.source}
            </strong>
          </div>

          <div>
            <span>Priority</span>
            <strong className={`view-priority ${
              complaint.priority.toLowerCase()
            }`}>
              {complaint.priority}
            </strong>
          </div>

          <div>
            <span>Status</span>

            <strong className={`complaint-status ${
              complaint.status.toLowerCase().replaceAll(" ", "-")
            }`}>
              {complaint.status}
            </strong>

          </div>

        </div>


        {/* CUSTOMER INFORMATION */}

        <section className="complaint-view-section">

          <h3>
            <UserRound size={20} />
            Customer Information
          </h3>

          <div className="complaint-view-grid">

            <div className="complaint-view-field">
              <span>Customer Name</span>
              <strong>{showValue(complaint.customerName)}</strong>
            </div>

            <div className="complaint-view-field">
              <span>Mobile Number</span>
              <strong>{showValue(complaint.phone)}</strong>
            </div>

            <div className="complaint-view-field">
              <span>Alternate Mobile Number</span>
              <strong>{showValue(complaint.alternatePhone)}</strong>
            </div>

            <div className="complaint-view-field">
              <span>Email Address</span>
              <strong>{showValue(complaint.email)}</strong>
            </div>

          </div>

        </section>


        {/* SERVICE LOCATION */}

        <section className="complaint-view-section">

          <h3>
            <MapPin size={20} />
            Service Location
          </h3>

          <div className="complaint-view-grid">

            <div className="complaint-view-field view-full-width">
              <span>Full Address</span>
              <strong>{showValue(complaint.address)}</strong>
            </div>

            <div className="complaint-view-field">
              <span>City</span>
              <strong>{showValue(complaint.city)}</strong>
            </div>

            <div className="complaint-view-field">
              <span>Pincode</span>
              <strong>{showValue(complaint.pincode)}</strong>
            </div>

            <div className="complaint-view-field view-full-width">
              <span>Nearby Landmark</span>
              <strong>{showValue(complaint.landmark)}</strong>
            </div>

          </div>

        </section>


        {/* COMPLAINT INFORMATION */}

        <section className="complaint-view-section">

          <h3>
            <ClipboardList size={20} />
            Complaint Information
          </h3>

          <div className="complaint-view-grid">

            <div className="complaint-view-field">
              <span>Complaint Category</span>
              <strong>{showValue(complaint.category)}</strong>
            </div>

            <div className="complaint-view-field">
              <span>Priority</span>
              <strong>{showValue(complaint.priority)}</strong>
            </div>

            <div className="complaint-view-field view-full-width">
              <span>Complaint Subject</span>
              <strong>{showValue(complaint.subject)}</strong>
            </div>

            <div className="complaint-view-field view-full-width">
              <span>Complaint Description</span>

              <div className="complaint-description-box">
                {showValue(complaint.description)}
              </div>

            </div>

          </div>

        </section>


        {/* SERVICE SCHEDULE */}

        <section className="complaint-view-section">

          <h3>
            <CalendarDays size={20} />
            Service Schedule
          </h3>

          <div className="complaint-view-grid">

            <div className="complaint-view-field">
              <span>Preferred Service Date</span>
              <strong>
                {complaint.serviceDate || "Not Scheduled"}
              </strong>
            </div>

            <div className="complaint-view-field">
              <span>Preferred Time</span>
              <strong>{showValue(complaint.serviceTime)}</strong>
            </div>

          </div>

        </section>


        {/* TECHNICIAN INFORMATION */}

        <section className="complaint-view-section">

          <h3>
            <UserCheck size={20} />
            Technician Information
          </h3>

          <div className="complaint-view-grid">

            <div className="complaint-view-field">
              <span>Assigned Technician</span>
              <strong>
                {complaint.technician || "Not Assigned"}
              </strong>
            </div>

            <div className="complaint-view-field">
              <span>Assignment Method</span>

              <strong>
                {complaint.assignmentMethod === "manual"
                  ? "Manual Assignment"
                  : complaint.assignmentMethod === "auto"
                  ? "Automatic Assignment"
                  : "Waiting Queue"}
              </strong>

            </div>

          </div>

        </section>


        {/* REGISTRATION INFORMATION */}

        <section className="complaint-view-section">

          <h3>
            <PhoneCall size={20} />
            Registration Information
          </h3>

          <div className="complaint-view-grid">

            <div className="complaint-view-field">
              <span>Registered Date & Time</span>

              <strong>
                {complaint.createdAt
                  ? new Date(complaint.createdAt).toLocaleString("en-IN")
                  : "Not Available"}
              </strong>

            </div>

            <div className="complaint-view-field">
              <span>Complaint Source</span>

              <strong>
                {complaint.source === "Phone"
                  ? "Customer Care - Phone Call"
                  : "Online Customer Portal"}
              </strong>

            </div>

          </div>

        </section>


        {/* FOOTER */}

        <div className="complaint-view-footer">

          <button
            type="button"
            onClick={onClose}
          >
            Close
          </button>

        </div>

      </div>

    </div>

  );

}

export default ComplaintView;
