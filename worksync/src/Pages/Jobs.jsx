
import { useState } from "react";
import AdminSidebar from "../components/AdminSidebar";
import ComplaintForm from "../components/ComplaintForm";
import ComplaintView from "../components/ComplaintView";
import AssignTechnician from "../components/AssignTechnician";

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
  X,
  Eye,
  UserPlus
} from "lucide-react";

function Jobs() {

  // STATE MANAGEMENT

  const [jobs, setJobs] = useState([]);
  const [search, setSearch] = useState("");
  const [sourceFilter, setSourceFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  const [showComplaintForm, setShowComplaintForm] = useState(false);

  const [nextTicketNumber, setNextTicketNumber] = useState(1001);

  const [selectedComplaint, setSelectedComplaint] = useState(null);
const [assignComplaint, setAssignComplaint] = useState(null);

  // SAVE COMPLAINT

  const handleSaveComplaint = (complaintData) => {

    const newComplaint = {
      ...complaintData,
      id: crypto.randomUUID(),
      ticketId: `WS-${nextTicketNumber}`
    };

    setJobs(prev => [...prev, newComplaint]);

    setNextTicketNumber(prev => prev + 1);

    setShowComplaintForm(false);

    setSearch("");
    setSourceFilter("All");
    setStatusFilter("All");

    alert(
      `Complaint Registered Successfully!\nTicket ID: ${newComplaint.ticketId}`
    );

  };
const handleAssignTechnician = (complaintId, technicianName) => {

  setJobs(prev =>
    prev.map(job =>
      job.id === complaintId
        ? {
            ...job,
            technician: technicianName,
            status: "Assigned",
            assignmentMethod: "manual",
            assignedAt: new Date().toISOString()
          }
        : job
    )
  );

  setAssignComplaint(null);

  alert("Technician Assigned Successfully!");

};

  // JOB STATISTICS

  const stats = [

    {
      title: "Total Complaints",
      count: jobs.length,
      icon: ClipboardList,
      color: "blue"
    },

    {
      title: "Phone Complaints",
      count: jobs.filter(job => job.source === "Phone").length,
      icon: Headset,
      color: "purple"
    },

    {
      title: "Online Complaints",
      count: jobs.filter(job => job.source === "Online").length,
      icon: Globe,
      color: "cyan"
    },

    {
      title: "Unassigned Jobs",
      count: jobs.filter(job => job.status === "Unassigned").length,
      icon: UserRoundX,
      color: "red"
    },

    {
      title: "Assigned Jobs",
      count: jobs.filter(job => job.status === "Assigned").length,
      icon: UserCheck,
      color: "blue"
    },

    {
      title: "In Progress",
      count: jobs.filter(job => job.status === "In Progress").length,
      icon: Clock,
      color: "orange"
    },

    {
      title: "Resolved Jobs",
      count: jobs.filter(job => job.status === "Resolved").length,
      icon: CircleCheck,
      color: "green"
    },

    {
      title: "Overdue Jobs",
      count: jobs.filter(job =>
        job.deadline &&
        new Date(job.deadline).getTime() < Date.now() &&
        job.status !== "Resolved"
      ).length,
      icon: AlarmClock,
      color: "red"
    },

    {
      title: "Reopened Jobs",
      count: jobs.filter(job => job.status === "Reopened").length,
      icon: RefreshCw,
      color: "purple"
    }

  ];


  // SEARCH AND FILTER

  const filteredJobs = jobs.filter(job => {

    const searchText = search.toLowerCase().trim();

    const matchesSearch = [
      job.ticketId,
      job.customerName,
      job.category,
      job.phone
    ].some(value =>
      String(value || "")
        .toLowerCase()
        .includes(searchText)
    );

    const matchesSource =
      sourceFilter === "All" ||
      job.source === sourceFilter;

    const matchesStatus =
      statusFilter === "All" ||
      job.status === statusFilter;

    return (
      matchesSearch &&
      matchesSource &&
      matchesStatus
    );

  });


  // RESET FILTERS

  const resetFilters = () => {

    setSearch("");
    setSourceFilter("All");
    setStatusFilter("All");

  };


  return (

    <div className="admin-layout">

      <AdminSidebar />

      <main className="admin-content">

        {/* JOBS MANAGEMENT HEADER */}

        <div className="job-management-header">

          <div>

            <h1>Jobs Management</h1>

            <p>
              Manage customer complaints and field service operations.
            </p>

          </div>

          <button
            type="button"
            className="register-complaint-btn"
            onClick={() =>
              setShowComplaintForm(prev => !prev)
            }
          >

            {showComplaintForm
              ? <X size={19} />
              : <PhoneCall size={19} />
            }

            {showComplaintForm
              ? "Close Form"
              : "Register Complaint"
            }

          </button>

        </div>


        {/* STATISTICS CARDS */}

        <div className="job-management-stats">

          {stats.map(item => (

            <div
              className="job-management-card"
              key={item.title}
            >

              <div className="job-stat-top">

                <span>{item.title}</span>

                <div className={`job-stat-icon ${item.color}`}>

                  <item.icon size={23} />

                </div>

              </div>

              <h2>{item.count}</h2>

            </div>

          ))}

        </div>


        {/* COMPLAINT REGISTRATION FORM */}

        {showComplaintForm && (

          <ComplaintForm
            onClose={() => setShowComplaintForm(false)}
            onSave={handleSaveComplaint}
          />

        )}


        {/* COMPLAINT AND JOB QUEUE */}

        <div className="complaint-queue">

          <div className="complaint-queue-header">

            <h2>Complaint & Job Queue</h2>

            <p>
              Monitor and manage all customer service requests.
            </p>

          </div>


          {/* SEARCH AND FILTERS */}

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


            {/* SOURCE FILTER */}

            <select
              value={sourceFilter}
              onChange={e => setSourceFilter(e.target.value)}
            >

              <option value="All">All Sources</option>
              <option value="Phone">Phone Call</option>
              <option value="Online">Online</option>

            </select>


            {/* STATUS FILTER */}

            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
            >

              <option value="All">All Status</option>
              <option value="Unassigned">Unassigned</option>
              <option value="Assigned">Assigned</option>
              <option value="In Progress">In Progress</option>
              <option value="Resolved">Resolved</option>
              <option value="Reopened">Reopened</option>

            </select>


            {/* RESET BUTTON */}

            <button
              type="button"
              className="job-reset-btn"
              onClick={resetFilters}
            >

              <RefreshCw size={16} />

              Reset

            </button>

          </div>


          {/* RESULT COUNT */}

          <p className="job-result-count">

            Showing {filteredJobs.length} of {jobs.length} complaints

          </p>


          {/* COMPLAINT TABLE */}

          <div className="complaint-table-wrapper">

            <table className="complaint-table">

              <thead>

                <tr>

                  <th>Ticket ID</th>
                  <th>Customer</th>
                  <th>Complaint</th>
                  <th>Source</th>
                  <th>Priority</th>
                  <th>Technician</th>
                  <th>Status</th>
                  <th>Actions</th>

                </tr>

              </thead>

              <tbody>

                {filteredJobs.length === 0 ? (

                  <tr>

                    <td colSpan="8">

                      <div className="job-empty-state">

                        <ClipboardList size={48} />

                        <h3>

                          {jobs.length === 0
                            ? "No complaints registered"
                            : "No matching complaints"}

                        </h3>

                        <p>

                          {jobs.length === 0
                            ? "New phone and online complaints will appear here."
                            : "Try changing your search or filters."}

                        </p>

                      </div>

                    </td>

                  </tr>

                ) : (

                  filteredJobs.map(job => (

                    <tr key={job.id}>

                      <td>{job.ticketId}</td>

                      <td>{job.customerName}</td>

                      <td>{job.category}</td>

                      <td>
                        {job.source === "Phone"
                          ? "Phone Call"
                          : job.source}
                      </td>

                      <td>{job.priority}</td>

                      <td>
                        {job.technician || "Not Assigned"}
                      </td>


                      {/* STATUS */}

                      <td>

                        <span
                          className={`complaint-status ${job.status
                            .toLowerCase()
                            .replaceAll(" ", "-")}`}
                        >

                          {job.status}

                        </span>

                      </td>


                      {/* ACTIONS - VIEW BUTTON */}

                      
<td>
  <div className="job-action-buttons">

    <button
      type="button"
      className="job-view-btn"
      onClick={() => setSelectedComplaint(job)}
    >
      <Eye size={17} />
      View
    </button>

    {(job.status === "Unassigned" ||
      job.status === "Assigned") && (

      <button
        type="button"
        className={
          job.technician
            ? "job-reassign-btn"
            : "job-assign-btn"
        }
        onClick={() => setAssignComplaint(job)}
      >
        {job.technician
          ? <RefreshCw size={17} />
          : <UserPlus size={17} />
        }

        {job.technician ? "Reassign" : "Assign"}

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


        {/* COMPLAINT DETAILS POPUP */}

        {selectedComplaint && (

          <ComplaintView
            complaint={selectedComplaint}
            onClose={() => setSelectedComplaint(null)}
          />

        )}

{assignComplaint && (

  <AssignTechnician
    complaint={assignComplaint}
    jobs={jobs}
    onClose={() => setAssignComplaint(null)}
    onAssign={handleAssignTechnician}
  />

)}
      </main>

    </div>

  );

}

export default Jobs;
