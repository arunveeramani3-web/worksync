
import { useState } from "react";

import {
  X,
  UserCheck,
  MapPin,
  Briefcase,
  CheckCircle,
  AlertCircle,
  RefreshCw
} from "lucide-react";

// Temporary Technician Data

const technicians = [

    {
  id: "EMP-008",
  name: "Santhosh",
  skill: "Hardware Technician",
  city: "Coimbatore",
  available: true,
  categories: [
    "Hardware Issue",
    "CCTV Service"
  ]
},
  {
    id: "EMP-001",
    name: "Kumar",
    skill: "Network Technician",
    city: "Coimbatore",
    available: true,
    categories: [
      "Internet Connectivity",
      "Network Failure",
      "Router Installation"
    ]
  },
  {
    id: "EMP-002",
    name: "Ravi",
    skill: "Hardware Technician",
    city: "Coimbatore",
    available: true,
    categories: [
      "Hardware Issue",
      "CCTV Service"
    ]
  },
  {
    id: "EMP-003",
    name: "Prakash",
    skill: "Software Technician",
    city: "Coimbatore",
    available: true,
    categories: [
      "Software Issue"
    ]
  },
  {
    id: "EMP-004",
    name: "Vijay",
    skill: "Electrical Technician",
    city: "Coimbatore",
    available: false,
    categories: [
      "Electrical Issue"
    ]
  },
  {
    id: "EMP-005",
    name: "Suresh",
    skill: "Network Technician",
    city: "Coimbatore",
    available: true,
    categories: [
      "Internet Connectivity",
      "Network Failure",
      "Router Installation"
    ]
  }
];

function AssignTechnician({
  complaint,
  jobs = [],
  onClose,
  onAssign
}) {

  const [selectedTechnician, setSelectedTechnician] =
    useState("");

  const [showAll, setShowAll] = useState(false);

  if (!complaint) return null;

  const isReassign = Boolean(complaint.technician);


  // CHECK TECHNICIAN WORKLOAD

  const getWorkload = (name) => {

    return jobs.filter(job =>
      job.technician === name &&
      job.status !== "Resolved"
    ).length;

  };


  // CHECK TECHNICIAN SUITABILITY

  const technicianList = technicians.map(tech => {

    const skillMatch = tech.categories.includes(
      complaint.category
    );

    const locationMatch =
      tech.city.toLowerCase().trim() ===
      (complaint.city || "").toLowerCase().trim();

    const workload = getWorkload(tech.name);

    const isCurrent =
      complaint.technician === tech.name;

    const eligible =
      skillMatch &&
      locationMatch &&
      tech.available &&
      workload < 5 &&
      !isCurrent;

    return {
      ...tech,
      skillMatch,
      locationMatch,
      workload,
      isCurrent,
      eligible
    };

  }).sort((a, b) => a.workload - b.workload);


  const suitableTechnicians = technicianList.filter(
    tech => tech.eligible
  );


  const visibleTechnicians = showAll
    ? technicianList
    : suitableTechnicians;


  // ASSIGN TECHNICIAN

  const handleAssign = () => {

    const technician = suitableTechnicians.find(
      tech => tech.id === selectedTechnician
    );

    if (!technician) {
      alert("Please select an eligible technician");
      return;
    }

    onAssign(complaint.id, technician.name);

  };


  // SELECT RECOMMENDED TECHNICIAN

  const handleRecommended = () => {

    if (suitableTechnicians.length > 0) {

      setSelectedTechnician(
        suitableTechnicians[0].id
      );

    }

  };


  return (

    <div className="assign-overlay">

      <div className="assign-modal">

        {/* HEADER */}

        <div className="assign-header">

          <div className="assign-header-left">

            <div className="assign-header-icon">

              {isReassign
                ? <RefreshCw size={26} />
                : <UserCheck size={26} />
              }

            </div>

            <div>

              <h2>
                {isReassign
                  ? "Reassign Technician"
                  : "Assign Technician"}
              </h2>

              <p>
                Select a suitable field service technician
              </p>

            </div>

          </div>

          <button
            type="button"
            className="assign-close-btn"
            onClick={onClose}
            aria-label="Close technician assignment"
          >
            <X size={23} />
          </button>

        </div>


        {/* COMPLAINT SUMMARY */}

        <div className="assign-complaint-summary">

          <div>
            <span>Ticket ID</span>
            <strong>{complaint.ticketId}</strong>
          </div>

          <div>
            <span>Complaint Category</span>
            <strong>{complaint.category}</strong>
          </div>

          <div>
            <span>Service Location</span>
            <strong>{complaint.city}</strong>
          </div>

          <div>
            <span>Priority</span>
            <strong>{complaint.priority}</strong>
          </div>

          <div>
            <span>Current Technician</span>
            <strong>
              {complaint.technician || "Not Assigned"}
            </strong>
          </div>

          <div>
            <span>Current Status</span>
            <strong>{complaint.status}</strong>
          </div>

        </div>


        {/* TECHNICIAN LIST HEADER */}

        <div className="assign-list-header">

          <div>

            <h3>Available Technicians</h3>

            <p>
              {suitableTechnicians.length} suitable
              technicians found
            </p>

          </div>

          <button
            type="button"
            className="recommended-btn"
            onClick={handleRecommended}
            disabled={suitableTechnicians.length === 0}
          >
            <CheckCircle size={17} />
            Select Recommended
          </button>

        </div>


        {/* SHOW ALL TECHNICIANS */}

        <label className="assign-show-all">

          <input
            type="checkbox"
            checked={showAll}
            onChange={e => setShowAll(e.target.checked)}
          />

          Show all technicians

        </label>


        {/* TECHNICIAN CARDS */}

        <div className="assign-technician-list">

          {visibleTechnicians.length === 0 ? (

            <div className="assign-empty-state">

              <AlertCircle size={42} />

              <h3>No suitable technicians found</h3>

              <p>
                No available technician matches the
                required skill and service location.
              </p>

            </div>

          ) : (

            visibleTechnicians.map(tech => (

              <label
                key={tech.id}
                className={`assign-technician-card
                  ${selectedTechnician === tech.id
                    ? "selected"
                    : ""}
                  ${!tech.eligible
                    ? "unavailable"
                    : ""}
                `}
              >

                <input
                  type="radio"
                  name="technician"
                  value={tech.id}
                  checked={selectedTechnician === tech.id}
                  disabled={!tech.eligible}
                  onChange={e =>
                    setSelectedTechnician(e.target.value)
                  }
                />


                {/* TECHNICIAN AVATAR */}

                <div className="assign-avatar">

                  {tech.name.charAt(0)}

                </div>


                {/* TECHNICIAN DETAILS */}

                <div className="assign-tech-details">

                  <h4>{tech.name}</h4>

                  <p>{tech.skill}</p>

                  <small>{tech.id}</small>

                  <div className="assign-tech-meta">

                    <span>
                      <MapPin size={15} />
                      {tech.city}
                    </span>

                    <span>
                      <Briefcase size={15} />
                      {tech.workload} Active Jobs
                    </span>

                  </div>


                  {/* MATCH INDICATORS */}

                  <div className="assign-match-tags">

                    <span className={
                      tech.skillMatch
                        ? "match-success"
                        : "match-error"
                    }>
                      {tech.skillMatch
                        ? "Skill Match"
                        : "Skill Mismatch"}
                    </span>

                    <span className={
                      tech.locationMatch
                        ? "match-success"
                        : "match-error"
                    }>
                      {tech.locationMatch
                        ? "Location Match"
                        : "Location Mismatch"}
                    </span>

                    {tech.workload >= 5 && (
                      <span className="match-error">
                        Workload Full
                      </span>
                    )}

                    {tech.isCurrent && (
                      <span className="match-error">
                        Currently Assigned
                      </span>
                    )}

                  </div>

                </div>


                {/* AVAILABILITY */}

                <div className="assign-tech-status">

                  <span className={
                    tech.available
                      ? "tech-available"
                      : "tech-unavailable"
                  }>
                    {tech.available
                      ? "Available"
                      : "Unavailable"}
                  </span>

                  {tech.eligible &&
                    suitableTechnicians[0]?.id === tech.id && (

                    <small className="recommended-label">
                      Recommended
                    </small>

                  )}

                </div>

              </label>

            ))

          )}

        </div>


        {/* FOOTER */}

        <div className="assign-footer">

          <button
            type="button"
            className="assign-cancel-btn"
            onClick={onClose}
          >
            Cancel
          </button>

          <button
            type="button"
            className="assign-confirm-btn"
            disabled={!selectedTechnician}
            onClick={handleAssign}
          >

            <UserCheck size={19} />

            {isReassign
              ? "Confirm Reassignment"
              : "Confirm Assignment"}

          </button>

        </div>

      </div>

    </div>

  );

}

export default AssignTechnician;
