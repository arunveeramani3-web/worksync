import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

import AdminSidebar from "../components/AdminSidebar";
import AdminComplaintForm from "../components/AdminComplaintForm";
import ComplaintView from "../components/ComplaintView";

import {
  API_BASE_URL,
  getAdminAuthorization,
  clearAdminAuth
} from "../services/adminAuth";

import {
  ClipboardList,
  Headset,
  Globe,
  UserRoundX,
  UserCheck,
  Clock,
  CircleCheck,
  AlarmClock,
  RefreshCw,
  PhoneCall,
  Search,
  Eye,
  UserPlus,
  X
} from "lucide-react";

const statusLabels = {
  WAITING_QUEUE: "Waiting Queue",
  ASSIGNED: "Assigned",
  IN_PROGRESS: "In Progress",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled"
};

const statusClasses = {
  WAITING_QUEUE: "unassigned",
  ASSIGNED: "assigned",
  IN_PROGRESS: "in-progress",
  COMPLETED: "resolved",
  CANCELLED: "cancelled"
};

function formatJob(job) {

  return {

    ...job,

    category: job.problemType,

    technician: job.technicianName,

    sourceCode: job.source,

    source:
      job.source === "CALL_CENTER"
        ? "Phone"
        : job.source === "ONLINE"
          ? "Online"
          : job.source,

    statusCode: job.status,

    status: statusLabels[job.status] || job.status,

    city: job.location,

    serviceDate: job.preferredDate,

    createdAt: job.createdDate,

    assignedAt: job.assignedDate,

    startedAt: job.startedDate,

    completedAt: job.completedDate

  };
}

function Jobs() {

  const navigate = useNavigate();

  const [jobs, setJobs] = useState([]);

  const [search, setSearch] = useState("");

  const [sourceFilter, setSourceFilter] =
    useState("All");

  const [statusFilter, setStatusFilter] =
    useState("All");

  const [showComplaintForm, setShowComplaintForm] =
    useState(false);

  const [selectedComplaint, setSelectedComplaint] =
    useState(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [success, setSuccess] = useState("");

  const [reload, setReload] = useState(0);

  // Fetch Jobs From Backend

  useEffect(() => {

    const controller = new AbortController();

    const fetchJobs = async () => {

      setLoading(true);

      setError("");

      try {

        const authorization = getAdminAuthorization();

        if (!authorization) {

          navigate("/", { replace: true });

          return;
        }

        const response = await fetch(
          `${API_BASE_URL}/jobs/all`,
          {
            method: "GET",

            headers: {
              Authorization: authorization,
              Accept: "application/json"
            },

            credentials: "omit",

            cache: "no-store",

            signal: controller.signal
          }
        );

        if (controller.signal.aborted) return;

        if (response.status === 401) {

          clearAdminAuth();

          navigate("/", { replace: true });

          return;
        }

        if (response.status === 403) {

          throw new Error("Admin access denied.");

        }

        if (!response.ok) {

          throw new Error(
            "Unable to retrieve complaint details."
          );

        }

        const data = await response.json();

        if (controller.signal.aborted) return;

        if (!Array.isArray(data)) {

          throw new Error("Invalid job data received.");

        }

        setJobs(data.map(formatJob));

      } catch (exception) {

        if (controller.signal.aborted) return;

        setJobs([]);

        setError(
          exception.message ||
          "Unable to connect to server."
        );

      } finally {

        if (!controller.signal.aborted) {

          setLoading(false);

        }

      }

    };

    fetchJobs();

    return () => controller.abort();

  }, [navigate, reload]);

  // Complaint Registration Success

  const handleComplaintSaved = (savedJob) => {

    setShowComplaintForm(false);

    setSuccess(
      `Complaint registered successfully! Ticket ID: ${savedJob.ticketId}`
    );

    setSearch("");

    setSourceFilter("All");

    setStatusFilter("All");

    setReload(prev => prev + 1);

  };

  // Job Statistics

  const stats = [

    {
      title: "Total Complaints",
      count: jobs.length,
      icon: ClipboardList,
      color: "blue"
    },

    {
      title: "Phone Complaints",
      count: jobs.filter(
        job => job.sourceCode === "CALL_CENTER"
      ).length,
      icon: Headset,
      color: "purple"
    },

    {
      title: "Online Complaints",
      count: jobs.filter(
        job => job.sourceCode === "ONLINE"
      ).length,
      icon: Globe,
      color: "cyan"
    },

    {
      title: "Waiting Queue",
      count: jobs.filter(
        job => job.statusCode === "WAITING_QUEUE"
      ).length,
      icon: UserRoundX,
      color: "red"
    },

    {
      title: "Assigned Jobs",
      count: jobs.filter(
        job => job.statusCode === "ASSIGNED"
      ).length,
      icon: UserCheck,
      color: "blue"
    },

    {
      title: "In Progress",
      count: jobs.filter(
        job => job.statusCode === "IN_PROGRESS"
      ).length,
      icon: Clock,
      color: "orange"
    },

    {
      title: "Completed Jobs",
      count: jobs.filter(
        job => job.statusCode === "COMPLETED"
      ).length,
      icon: CircleCheck,
      color: "green"
    },

    {
      title: "Overdue Jobs",
      count: null,
      icon: AlarmClock,
      color: "red"
    },

    {
      title: "Cancelled Jobs",
      count: jobs.filter(
        job => job.statusCode === "CANCELLED"
      ).length,
      icon: RefreshCw,
      color: "purple"
    }

  ];

  // Search and Filters

  const filteredJobs = jobs.filter(job => {

    const searchText = search.toLowerCase().trim();

    const matchesSearch = [

      job.ticketId,
      job.customerName,
      job.problemType,
      job.phone,
      job.technicianName,
      job.location

    ].some(value =>

      String(value || "")
        .toLowerCase()
        .includes(searchText)

    );

    const matchesSource =
      sourceFilter === "All" ||
      job.sourceCode === sourceFilter;

    const matchesStatus =
      statusFilter === "All" ||
      job.statusCode === statusFilter;

    return (
      matchesSearch &&
      matchesSource &&
      matchesStatus
    );

  });

  const resetFilters = () => {

    setSearch("");

    setSourceFilter("All");

    setStatusFilter("All");

  };

  const refreshJobs = () => {

    setSelectedComplaint(null);

    setReload(prev => prev + 1);

  };

  return (

    <div className="admin-layout">

      <AdminSidebar />

      <main className="admin-content">

        {/* Header */}

        <div className="job-management-header">

          <div>

            <h1>Jobs Management</h1>

            <p>
              Manage customer complaints and
              field service operations.
            </p>

          </div>

          <button
  type="button"
  className="register-complaint-btn"
  onClick={() => {
    setSuccess("");
    setSelectedComplaint(null);
    setShowComplaintForm(true);
  }}
>
  <PhoneCall size={19} />
  Register Complaint
</button>

        </div>

        {/* Statistics */}

        <div className="job-management-stats">

          {stats.map(item => (

            <div
              className="job-management-card"
              key={item.title}
            >

              <div className="job-stat-top">

                <span>{item.title}</span>

                <div
                  className={`job-stat-icon ${item.color}`}
                >

                  <item.icon size={23} />

                </div>

              </div>

              <h2>

                {loading
                  ? "..."
                  : error || item.count === null
                    ? "—"
                    : item.count
                }

              </h2>

              {item.count === null && (

                <small>Integration pending</small>

              )}

            </div>

          ))}

        </div>

        {/* Success Message */}

        {success && (

          <div
            role="status"
            style={{
              background: "#f0fdf4",
              border: "1px solid #bbf7d0",
              color: "#166534",
              padding: "15px",
              borderRadius: "10px",
              marginBottom: "20px",
              display: "flex",
              alignItems: "center",
              gap: "12px"
            }}
          >

            <CircleCheck size={23} />

            <strong style={{ flex: 1 }}>
              {success}
            </strong>

            <button
              type="button"
              onClick={() => setSuccess("")}
              aria-label="Close success message"
              style={{
                border: "none",
                background: "transparent",
                color: "inherit",
                cursor: "pointer"
              }}
            >

              <X size={19} />

            </button>

          </div>

        )}

        {/* Complaint Registration Form */}

        {showComplaintForm && (

          <AdminComplaintForm

            onClose={() =>
              setShowComplaintForm(false)
            }

            onSaved={handleComplaintSaved}

          />

        )}

        {/* Error Message */}

        {error && (

          <div
            role="alert"
            style={{
              padding: "15px",
              marginBottom: "20px",
              background: "#fef2f2",
              border: "1px solid #fecaca",
              borderRadius: "10px",
              color: "#b91c1c"
            }}
          >

            <strong>Unable to load complaints</strong>

            <p>{error}</p>

            <button
              type="button"
              className="job-reset-btn"
              onClick={refreshJobs}
              disabled={loading}
            >

              <RefreshCw size={16} />

              Retry

            </button>

          </div>

        )}

        {/* Complaint Queue */}

        <div className="complaint-queue">

          <div className="complaint-queue-header">

            <h2>Complaint & Job Queue</h2>

            <p>
              Monitor and manage all customer
              service requests.
            </p>

          </div>

          {/* Search and Filters */}

          <div className="job-management-filters">

            <div className="job-search-box">

              <Search size={19} />

              <input
                type="search"
                placeholder="Search ticket, customer, phone..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />

            </div>

            <select
              value={sourceFilter}
              onChange={e =>
                setSourceFilter(e.target.value)
              }
            >

              <option value="All">
                All Sources
              </option>

              <option value="CALL_CENTER">
                Phone Call
              </option>

              <option value="ONLINE">
                Online
              </option>

            </select>

            <select
              value={statusFilter}
              onChange={e =>
                setStatusFilter(e.target.value)
              }
            >

              <option value="All">
                All Status
              </option>

              <option value="WAITING_QUEUE">
                Waiting Queue
              </option>

              <option value="ASSIGNED">
                Assigned
              </option>

              <option value="IN_PROGRESS">
                In Progress
              </option>

              <option value="COMPLETED">
                Completed
              </option>

              <option value="CANCELLED">
                Cancelled
              </option>

            </select>

            <button
              type="button"
              className="job-reset-btn"
              onClick={resetFilters}
            >

              <RefreshCw size={16} />

              Reset

            </button>

            <button
              type="button"
              className="job-reset-btn"
              onClick={refreshJobs}
              disabled={loading}
            >

              <RefreshCw size={16} />

              {loading ? "Loading..." : "Refresh"}

            </button>

          </div>

          {/* Result Count */}

          <p
            className="job-result-count"
            role="status"
          >

            {loading
              ? "Loading complaints from server..."
              : error
                ? "Complaint data unavailable"
                : `Showing ${filteredJobs.length} of ${jobs.length} complaints`
            }

          </p>

          {/* Complaint Table */}

          <div className="complaint-table-wrapper">

            <table className="complaint-table">

              <thead>

                <tr>

                  <th>Ticket ID</th>
                  <th>Customer</th>
                  <th>Complaint</th>
                  <th>Source</th>
                  <th>Technician</th>
                  <th>Status</th>
                  <th>Actions</th>

                </tr>

              </thead>

              <tbody>

                {loading ? (

                  <tr>

                    <td colSpan={7}>

                      <div className="job-empty-state">

                        <RefreshCw size={38} />

                        <h3>Loading Complaints</h3>

                        <p>
                          Retrieving data from WorkSync server.
                        </p>

                      </div>

                    </td>

                  </tr>

                ) : error ? (

                  <tr>

                    <td colSpan={7}>

                      <div className="job-empty-state">

                        <ClipboardList size={48} />

                        <h3>Unable to Load Complaints</h3>

                        <p>
                          Check backend connection and retry.
                        </p>

                      </div>

                    </td>

                  </tr>

                ) : filteredJobs.length === 0 ? (

                  <tr>

                    <td colSpan={7}>

                      <div className="job-empty-state">

                        <ClipboardList size={48} />

                        <h3>

                          {jobs.length === 0
                            ? "No complaints registered"
                            : "No matching complaints"
                          }

                        </h3>

                        <p>

                          {jobs.length === 0
                            ? "New phone and online complaints will appear here."
                            : "Try changing your search or filters."
                          }

                        </p>

                      </div>

                    </td>

                  </tr>

                ) : (

                  filteredJobs.map(job => (

                    <tr key={job.id}>

                      <td>{job.ticketId}</td>

                      <td>{job.customerName}</td>

                      <td>{job.problemType}</td>

                      <td>

                        {job.sourceCode === "CALL_CENTER"
                          ? "Phone Call"
                          : job.source
                        }

                      </td>

                      <td>

                        {job.technicianName ||
                          "Not Assigned"}

                      </td>

                      <td>

                        <span
                          className={`complaint-status ${
                            statusClasses[job.statusCode] || ""
                          }`}
                        >

                          {job.status}

                        </span>

                      </td>

                      <td>

                        <div className="job-action-buttons">

                          <button
                            type="button"
                            className="job-view-btn"
                            onClick={() =>
                              setSelectedComplaint(job)
                            }
                          >

                            <Eye size={17} />

                            View

                          </button>

                          {job.statusCode === "WAITING_QUEUE" && (

                            <button
                              type="button"
                              className="job-assign-btn"
                              disabled
                              title="Technician assignment integration pending"
                            >

                              <UserPlus size={17} />

                              Assign

                            </button>

                          )}

                        </div>

                      </td>

                    </tr>

                  ))

                )}

              </tbody>

            </table>

          </div>

        </div>

        {/* Complaint View */}

        {selectedComplaint && (

          <ComplaintView

            complaint={selectedComplaint}

            onClose={() =>
              setSelectedComplaint(null)
            }

          />

        )}

      </main>

    </div>

  );

}

export default Jobs;