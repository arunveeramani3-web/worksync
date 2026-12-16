import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";

import {
  ArrowLeft,
  UserRound,
  BriefcaseBusiness,
  Landmark,
  FileText,
  PhoneCall,
  X,
  Eye,
  Download,
  ShieldCheck
} from "lucide-react";

import {
  API_BASE_URL,
  getAdminAuthorization,
  clearAdminAuth
} from "../services/adminAuth";

// Profile Tabs

const tabs = [
  { id: "personal", label: "Personal", icon: UserRound },
  { id: "employment", label: "Employment", icon: BriefcaseBusiness },
  { id: "bank", label: "Bank Details", icon: Landmark },
  { id: "documents", label: "Documents", icon: FileText },
  { id: "emergency", label: "Emergency Contact", icon: PhoneCall }
];

// Document Categories

const documentTypes = [
  ["AADHAAR_FRONT", "Identity Proof - Front"],
  ["AADHAAR_BACK", "Identity Proof - Back"],
  ["PAN_CARD", "PAN Card"],
  ["BANK_PASSBOOK", "Bank Passbook"],
  ["EDUCATION_CERTIFICATE", "Education Certificate"],
  ["EXPERIENCE_CERTIFICATE", "Experience Certificate"],
  ["DRIVING_LICENCE", "Driving Licence"],
  ["RESUME", "Resume"]
];

// Reusable Information Field

function Info({ label, value }) {
  return (
    <div className="profile-info-field">
      <label>{label}</label>

      <p>
        {value === null ||
        value === undefined ||
        value === ""
          ? "Not Provided"
          : value}
      </p>
    </div>
  );
}

// Authenticated API Request

async function profileRequest(path, signal) {

  const authorization = getAdminAuthorization();

  if (!authorization) {

    const error = new Error("Please login again.");
    error.status = 401;
    throw error;

  }

  const response = await fetch(
    `${API_BASE_URL}${path}`,
    {
      method: "GET",

      headers: {
        Authorization: authorization
      },

      credentials: "omit",
      cache: "no-store",
      signal
    }
  );

  if (!response.ok) {

    const messages = {
      401: "Authentication expired. Please login again.",
      403: "Access denied.",
      404: "Record not found.",
      500: "Server error."
    };

    const error = new Error(
      messages[response.status] ||
      `Request failed (${response.status})`
    );

    error.status = response.status;

    throw error;
  }

  return response;
}

// Bank, Documents and Emergency Information

function RemoteProfileDetails({ employeeId, activeTab }) {

  const navigate = useNavigate();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [documentError, setDocumentError] = useState("");
  const [documentAction, setDocumentAction] = useState("");
  const [preview, setPreview] = useState(null);

  const actionController = useRef(null);

  // Fetch Information From Backend

  useEffect(() => {

    const controller = new AbortController();

    async function fetchDetails() {

      const endpoints = {
        bank: "bank-details",
        documents: "documents",
        emergency: "emergency-contact"
      };

      try {

        const response = await profileRequest(
          `/employees/${employeeId}/${endpoints[activeTab]}`,
          controller.signal
        );

        const result = await response.json();

        if (controller.signal.aborted) return;

        if (
          activeTab === "documents" &&
          !Array.isArray(result)
        ) {
          throw new Error("Invalid document data received.");
        }

        setData(result);

      } catch (exception) {

        if (controller.signal.aborted) return;

        if (exception.status === 401) {

          clearAdminAuth();
          navigate("/", { replace: true });
          return;

        }

        if (
          exception.status === 404 &&
          activeTab !== "documents"
        ) {

          setData(null);
          return;

        }

        setError(
          exception.message ||
          "Unable to retrieve employee information."
        );

      } finally {

        if (!controller.signal.aborted) {
          setLoading(false);
        }

      }

    }

    fetchDetails();

    return () => controller.abort();

  }, [employeeId, activeTab, navigate]);

  // Cancel Document Request When Profile Closes

  useEffect(() => {

    return () => {
      actionController.current?.abort();
    };

  }, []);

  // Clean Up Document Preview URL

  useEffect(() => {

    return () => {

      if (preview?.url) {
        URL.revokeObjectURL(preview.url);
      }

    };

  }, [preview]);

  // Document View and Download

  const handleDocument = async (document, action) => {

    if (documentAction) return;

    setDocumentError("");

    setDocumentAction(
      `${document.documentType}-${action}`
    );

    const controller = new AbortController();

    actionController.current = controller;

    try {

      const response = await profileRequest(
        `/employees/${employeeId}/documents/${document.documentType}/${action}`,
        controller.signal
      );

      const blob = await response.blob();

      if (controller.signal.aborted) return;

      if (action === "view") {

        const allowedTypes = [
          "image/jpeg",
          "image/png",
          "application/pdf"
        ];

        if (!allowedTypes.includes(blob.type)) {
          throw new Error("Unsupported document preview.");
        }

        const url = URL.createObjectURL(blob);

        setPreview({
          url,
          type: blob.type,
          name: document.fileName
        });

      } else {

        const url = URL.createObjectURL(blob);

        const link = window.document.createElement("a");

        link.href = url;

        link.download = (
          document.fileName ||
          "employee-document"
        ).replace(/[\\/:*?"<>|\x00-\x1F]/g, "_");

        window.document.body.appendChild(link);

        link.click();

        link.remove();

        setTimeout(() => {
          URL.revokeObjectURL(url);
        }, 1000);

      }

    } catch (exception) {

      if (controller.signal.aborted) return;

      if (exception.status === 401) {

        clearAdminAuth();
        navigate("/", { replace: true });
        return;

      }

      setDocumentError(
        exception.message ||
        "Unable to access document."
      );

    } finally {

      if (!controller.signal.aborted) {
        setDocumentAction("");
      }

    }

  };

  // Loading

  if (loading) {

    return (
      <p role="status">
        Loading employee information...
      </p>
    );

  }

  // Error Message

  if (error) {

    return (
      <div role="alert" style={{ color: "#dc2626" }}>
        {error}
      </div>
    );

  }

  // Bank Details

  if (activeTab === "bank") {

    return (
      <>
        <h3>Bank Account Information</h3>

        {!data ? (

          <p>Bank details not registered.</p>

        ) : (

          <>
            <div className="profile-info-grid">

              <Info
                label="Account Holder"
                value={data.accountHolder}
              />

              <Info
                label="Bank Name"
                value={data.bankName}
              />

              <Info
                label="Account Number"
                value={data.accountNumber}
              />

              <Info
                label="IFSC Code"
                value={data.ifscCode}
              />

              <Info
                label="Branch Name"
                value={data.branchName}
              />

              <Info
                label="Account Type"
                value={data.accountType}
              />

            </div>

            <div className="bank-security-note">
              <ShieldCheck size={22} />

              <span>
                Account number is masked by the backend
                for privacy.
              </span>
            </div>
          </>

        )}
      </>
    );

  }

  // Employee Documents

  if (activeTab === "documents") {

    const uploadedDocuments = data || [];

    return (
      <>
        <h3>Employee Documents</h3>

        <p>
          {uploadedDocuments.length} documents uploaded
        </p>

        {documentError && (

          <p role="alert" style={{ color: "#dc2626" }}>
            {documentError}
          </p>

        )}

        <div className="profile-document-grid">

          {documentTypes.map(([type, label]) => {

            const document = uploadedDocuments.find(
              item => item.documentType === type
            );

            return (

              <div
                className="profile-document-card"
                key={type}
              >

                <FileText size={32} color="#2563eb" />

                <h4>{label}</h4>

                {document ? (

                  <>
                    <p className="upload-success">
                      Uploaded
                    </p>

                    <p style={{ overflowWrap: "anywhere" }}>
                      {document.fileName}
                    </p>

                    <small>
                      {(document.fileSize / 1024).toFixed(1)} KB
                    </small>

                    <div className="document-actions">

                      <button
                        type="button"
                        className="document-view-btn"
                        disabled={Boolean(documentAction)}
                        onClick={() =>
                          handleDocument(document, "view")
                        }
                      >
                        <Eye size={16} />

                        {documentAction === `${type}-view`
                          ? "Loading..."
                          : "View"}
                      </button>

                      <button
                        type="button"
                        className="document-view-btn"
                        disabled={Boolean(documentAction)}
                        onClick={() =>
                          handleDocument(document, "download")
                        }
                      >
                        <Download size={16} />

                        {documentAction === `${type}-download`
                          ? "Downloading..."
                          : "Download"}
                      </button>

                    </div>
                  </>

                ) : (

                  <p>Not Uploaded</p>

                )}

              </div>

            );

          })}

        </div>

        {/* Document Preview */}

        {preview && (

          <div
            className="profile-document-card"
            style={{
              marginTop: "20px",
              padding: "20px"
            }}
          >

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "15px",
                gap: "12px"
              }}
            >

              <h4>{preview.name}</h4>

              <button
                type="button"
                className="profile-close-btn"
                onClick={() => setPreview(null)}
                aria-label="Close document preview"
              >
                <X size={22} />
              </button>

            </div>

            {preview.type.startsWith("image/") ? (

              <img
                src={preview.url}
                alt="Employee Document"
                style={{
                  width: "100%",
                  maxHeight: "550px",
                  objectFit: "contain"
                }}
              />

            ) : (

              <iframe
                src={preview.url}
                title="Employee PDF Document"
                style={{
                  width: "100%",
                  height: "550px",
                  border: "none"
                }}
              />

            )}

          </div>

        )}

        <div className="bank-security-note">
          <ShieldCheck size={22} />

          <span>
            Employee documents are restricted to
            authorized administrators.
          </span>
        </div>

      </>
    );

  }

  // Emergency Contact

  if (activeTab === "emergency") {

    return (
      <>
        <h3>Emergency Contact Information</h3>

        {!data ? (

          <p>Emergency contact not registered.</p>

        ) : (

          <div className="profile-info-grid">

            <Info
              label="Contact Person"
              value={data.emergencyName}
            />

            <Info
              label="Relationship"
              value={data.emergencyRelation}
            />

            <Info
              label="Primary Phone"
              value={data.emergencyPhone}
            />

            <Info
              label="Contact Address"
              value={data.emergencyAddress}
            />

          </div>

        )}

      </>
    );

  }

  return null;
}

// Main Employee Profile

function EmployeeProfile({ employee, onClose }) {

  const [activeTab, setActiveTab] = useState("personal");

  if (!employee) return null;

  return (

    <div className="employee-profile">

      {/* Top Navigation */}

      <div className="profile-topbar">

        <button
          type="button"
          className="profile-back-btn"
          onClick={onClose}
        >
          <ArrowLeft size={18} />
          Back to Employees
        </button>

        <button
          type="button"
          className="profile-close-btn"
          onClick={onClose}
          aria-label="Close employee profile"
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
              type="button"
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

              <Info
                label="Department"
                value={employee.department}
              />

              <Info
                label="Designation"
                value={employee.designation}
              />

              <Info
                label="Joining Date"
                value={employee.joiningDate}
              />

              <Info
                label="Employment Type"
                value={employee.employmentType}
              />

              <Info
                label="Monthly Salary"
                value={
                  employee.salary != null &&
                  employee.salary !== ""
                    ? `₹${Number(employee.salary).toLocaleString("en-IN")}`
                    : ""
                }
              />

              <Info
                label="Work Location"
                value={employee.workLocation}
              />

              <Info
                label="Work Shift"
                value={employee.workShift}
              />

              <Info
                label="Status"
                value={employee.status}
              />

            </div>
          </>

        )}

        {/* Backend Connected Profile Tabs */}

        {["bank", "documents", "emergency"].includes(activeTab) && (

          <RemoteProfileDetails
            key={`${employee.id}-${activeTab}`}
            employeeId={employee.id}
            activeTab={activeTab}
          />

        )}

      </div>

    </div>

  );

}

export default EmployeeProfile;