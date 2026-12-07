
import { useState } from "react";

import {
  ArrowLeft,
  UserRound,
  BriefcaseBusiness,
  Landmark,
  FileText,
  PhoneCall,
  X
} from "lucide-react";

function EmployeeProfile({ employee, onClose }) {

  const [activeTab, setActiveTab] = useState("personal");

  if (!employee) return null;

  const tabs = [
    { id: "personal", label: "Personal", icon: UserRound },
    { id: "employment", label: "Employment", icon: BriefcaseBusiness },
    { id: "bank", label: "Bank Details", icon: Landmark },
    { id: "documents", label: "Documents", icon: FileText },
    { id: "emergency", label: "Emergency Contact", icon: PhoneCall }
  ];

  // Reusable Information Field

  const Info = ({ label, value }) => (
    <div className="profile-info-field">
      <label>{label}</label>
      <p>{value || "Not Provided"}</p>
    </div>
  );

  // Mask Bank Account Number

  const maskAccount = (number) => {
    if (!number) return "Not Provided";

    return "XXXXXX" + String(number).slice(-4);
  };

  // Employee Documents

  const documents = [
    ["Identity Proof - Front", employee.identityProof],
    ["Identity Proof - Back", employee.identityBack],
    ["PAN Card", employee.panCard],
    ["Bank Passbook", employee.bankPassbook],
    ["Education Certificate", employee.educationCertificate],
    ["Experience Certificate", employee.experienceCertificate],
    ["Driving Licence", employee.drivingLicence],
    ["Resume", employee.resume]
  ];

  return (

    <div className="employee-profile">

      {/* Top Navigation */}

      <div className="profile-topbar">

        <button
          className="profile-back-btn"
          onClick={onClose}
        >
          <ArrowLeft size={18} />
          Back to Employees
        </button>

        <button
          className="profile-close-btn"
          onClick={onClose}
        >
          <X size={22} />
        </button>

      </div>

      {/* Profile Header */}

      <div className="employee-profile-header">

        {employee.photoPreview ? (

          <img
            src={employee.photoPreview}
            alt="Employee Profile"
            className="employee-profile-photo"
          />

        ) : (

          <div className="employee-profile-avatar">
            <UserRound size={45} />
          </div>

        )}

        <div className="employee-profile-name">

          <h2>{employee.name}</h2>

          <p>
            {employee.designation} | {employee.department}
          </p>

          <p>{employee.employeeId || employee.id}</p>

          <span className="profile-status">
            {employee.status}
          </span>

        </div>

      </div>

      {/* Profile Tabs */}

      <div className="employee-profile-tabs">

        {tabs.map(tab => {

          const Icon = tab.icon;

          return (

            <button
              key={tab.id}
              className={
                activeTab === tab.id
                  ? "profile-tab selected-tab"
                  : "profile-tab"
              }
              onClick={() => setActiveTab(tab.id)}
            >

              <Icon size={18} />

              {tab.label}

            </button>

          );

        })}

      </div>

      <div className="employee-profile-content">

        {/* Personal Details */}

        {activeTab === "personal" && (

          <>

            <h3>Personal Information</h3>

            <div className="profile-info-grid">

              <Info label="Full Name" value={employee.name} />

              <Info label="Email Address" value={employee.email} />

              <Info label="Phone Number" value={employee.phone} />

              <Info label="Date of Birth" value={employee.dob} />

              <Info label="Gender" value={employee.gender} />

              <Info label="Address" value={employee.address} />

            </div>

          </>

        )}

        {/* Employment Details */}

        {activeTab === "employment" && (

          <>

            <h3>Employment Information</h3>

            <div className="profile-info-grid">

              <Info
                label="Employee ID"
                value={employee.employeeId || employee.id}
              />

              <Info label="Department" value={employee.department} />

              <Info label="Designation" value={employee.designation} />

              <Info label="Joining Date" value={employee.joiningDate} />

              <Info label="Employment Type" value={employee.employmentType} />

              <Info
                label="Monthly Salary"
                value={
                  employee.salary !== "" &&
                  employee.salary != null
                    ? `₹${employee.salary}`
                    : ""
                }
              />

              <Info label="Work Location" value={employee.workLocation} />

              <Info label="Work Shift" value={employee.workShift} />

              <Info label="Status" value={employee.status} />

            </div>

          </>

        )}

        {/* Bank Details */}

        {activeTab === "bank" && (

          <>

            <h3>Bank Account Information</h3>

            <div className="profile-info-grid">

              <Info label="Account Holder" value={employee.accountHolder} />

              <Info label="Bank Name" value={employee.bankName} />

              <Info
                label="Account Number"
                value={maskAccount(employee.accountNumber)}
              />

              <Info label="IFSC Code" value={employee.ifscCode} />

              <Info label="Branch Name" value={employee.branchName} />

              <Info label="Account Type" value={employee.accountType} />

            </div>

          </>

        )}

        {/* Documents */}

        {activeTab === "documents" && (

          <>

            <h3>Employee Documents</h3>

            <div className="profile-document-grid">

              {documents.map(([label, document]) => (

                <div
                  className="profile-document-card"
                  key={label}
                >

                  <FileText size={32} color="#2563eb" />

                  <h4>{label}</h4>

                  <p>
                    {document
                      ? "File selected"
                      : "Not Uploaded"}
                  </p>

                </div>

              ))}

            </div>

          </>

        )}

        {/* Emergency Contact */}

        {activeTab === "emergency" && (

          <>

            <h3>Emergency Contact Information</h3>

            <div className="profile-info-grid">

              <Info label="Contact Person" value={employee.emergencyName} />

              <Info label="Relationship" value={employee.relationship} />

              <Info label="Primary Phone" value={employee.emergencyPhone} />

              <Info label="Alternate Phone" value={employee.alternatePhone} />

              <Info label="Contact Address" value={employee.emergencyAddress} />

              <Info label="City" value={employee.emergencyCity} />

            </div>

          </>

        )}

      </div>

    </div>

  );

}

export default EmployeeProfile;
