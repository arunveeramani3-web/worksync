import { useState } from "react";

import PersonalDetails from "./PersonalDetails";
import EmploymentDetails from "./EmploymentDetails";
import BankDetails from "./BankDetails";
import DocumentUpload from "./DocumentUpload";
import EmergencyContact from "./EmergencyContact";

function EmployeeForm({ onClose, onSave, editEmployee }) {

  const [step, setStep] = useState(1);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [employee, setEmployee] = useState({

    // Personal Details

    name: "",
    email: "",
    phone: "",
    dob: "",
    gender: "",
    address: "",
    photo: null,
    photoPreview: "",

    // Employment Details

    department: "",
    designation: "",
    joiningDate: "",
    salary: "",
    employmentType: "",
    workLocation: "",
    workShift: "",
    status: "Active",

    // Bank Details

    accountHolder: "",
    bankName: "",
    accountNumber: "",
    confirmAccountNumber: "",
    ifscCode: "",
    branchName: "",
    accountType: "",

    // Documents

    identityProof: null,
    identityBack: null,
    panCard: null,
    bankPassbook: null,
    educationCertificate: null,
    experienceCertificate: null,
    drivingLicence: null,
    resume: null,

    // Emergency Contact

    emergencyName: "",
    relationship: "",
    emergencyPhone: "",
    alternatePhone: "",
    emergencyAddress: "",
    emergencyCity: "",

    // Existing Employee Details

    ...editEmployee,

    confirmAccountNumber:
      editEmployee?.accountNumber || ""

  });

  // Registration Steps

  const steps = [
    "Personal Details",
    "Employment",
    "Bank Details",
    "Documents",
    "Emergency Contact"
  ];

  // Handle Input Changes

  const handleChange = (e) => {

    const { name, value } = e.target;

    setError("");

    setEmployee(prev => ({
      ...prev,
      [name]: value
    }));

  };

  // Bank Details Validation

  const validateBankDetails = () => {

    if (!employee.accountNumber) {
      setError("Please enter bank account number.");
      return false;
    }

    if (
      employee.accountNumber !==
      employee.confirmAccountNumber
    ) {
      setError("Account numbers do not match.");
      return false;
    }

    if (!/^[0-9]{9,18}$/.test(employee.accountNumber)) {
      setError("Enter a valid bank account number.");
      return false;
    }

    if (
      !/^[A-Z]{4}0[A-Z0-9]{6}$/.test(employee.ifscCode)
    ) {
      setError("Enter a valid IFSC code.");
      return false;
    }

    return true;

  };

  // Mandatory Documents Validation

  const validateDocuments = () => {

    if (!employee.identityProof) {
      setError("Please upload Aadhaar Front.");
      return false;
    }

    if (!employee.identityBack) {
      setError("Please upload Aadhaar Back.");
      return false;
    }

    if (!employee.panCard) {
      setError("Please upload PAN Card.");
      return false;
    }

    if (!employee.bankPassbook) {
      setError("Please upload Bank Passbook.");
      return false;
    }

    return true;

  };

  // Emergency Contact Validation

  const validateEmergencyContact = () => {

    if (!employee.emergencyName.trim()) {
      setError("Please enter emergency contact name.");
      return false;
    }

    if (!employee.relationship.trim()) {
      setError("Please select relationship.");
      return false;
    }

    if (!/^[0-9]{10}$/.test(employee.emergencyPhone)) {
      setError("Enter a valid 10-digit emergency phone number.");
      return false;
    }

    if (employee.phone === employee.emergencyPhone) {
      setError(
        "Emergency contact number must be different from employee number."
      );
      return false;
    }

    if (!employee.emergencyAddress.trim()) {
      setError("Please enter emergency contact address.");
      return false;
    }

    return true;

  };

  // Next Step and Save Employee

  const nextStep = async (e) => {

    e.preventDefault();

    if (saving) return;

    setError("");

    // Bank Details Validation

    if (step === 3 && !validateBankDetails()) {
      return;
    }

    // Documents Validation

    if (step === 4 && !validateDocuments()) {
      return;
    }

    // Move to Next Step

    if (step < 5) {

      setStep(prev => prev + 1);
      return;

    }

    // Emergency Contact Validation

    if (!validateEmergencyContact()) {
      return;
    }

    // Final Bank and Document Validation

    if (!validateBankDetails()) {
      setStep(3);
      return;
    }

    if (!validateDocuments()) {
      setStep(4);
      return;
    }

    // Check Save Function

    if (typeof onSave !== "function") {

      setError("Save function is not connected.");
      return;

    }

    // Backend Save Workflow

    setSaving(true);

    try {

      // Keep confirmAccountNumber for backend validation

      await onSave({ ...employee });

    } catch (exception) {

      setError(
        exception.message ||
        "Unable to register employee. Please try again."
      );

    } finally {

      setSaving(false);

    }

  };

  // Previous Step Function

  const previousStep = () => {

    if (saving) return;

    setError("");

    if (step > 1) {

      setStep(prev => prev - 1);

    }

  };

  return (

    <div className="onboarding-form">

      {/* Form Header */}

      <div className="onboarding-header">

        <div>

          <h2>
            {editEmployee
              ? "Edit Employee Details"
              : "New Employee Registration"}
          </h2>

          <p>WorkSync Employee Onboarding</p>

        </div>

        <button
          type="button"
          className="onboarding-close"
          onClick={onClose}
          disabled={saving}
        >
          Close
        </button>

      </div>

      {/* Step Indicator */}

      <div className="registration-steps">

        {steps.map((item, index) => (

          <div
            key={index}
            className={`registration-step ${
              step >= index + 1
                ? "active-step"
                : ""
            }`}
          >

            <div className="step-number">

              {step > index + 1 ? "✓" : index + 1}

            </div>

            <span>{item}</span>

          </div>

        ))}

      </div>

      {/* Employee Registration Form */}

      <form
        onSubmit={nextStep}
        aria-busy={saving}
      >

        <div
          className="registration-content"
          inert={saving}
        >

          {/* Step 1 - Personal Details */}

          {step === 1 && (

            <PersonalDetails
              employee={employee}
              setEmployee={setEmployee}
              handleChange={handleChange}
            />

          )}

          {/* Step 2 - Employment Details */}

          {step === 2 && (

            <EmploymentDetails
              employee={employee}
              handleChange={handleChange}
            />

          )}

          {/* Step 3 - Bank Details */}

          {step === 3 && (

            <BankDetails
              employee={employee}
              handleChange={handleChange}
            />

          )}

          {/* Step 4 - Document Upload */}

          {step === 4 && (

            <DocumentUpload
              employee={employee}
              setEmployee={setEmployee}
            />

          )}

          {/* Step 5 - Emergency Contact */}

          {step === 5 && (

            <EmergencyContact
              employee={employee}
              handleChange={handleChange}
            />

          )}

        </div>

        {/* Error Message */}

        {error && (

          <div
            className="registration-error"
            role="alert"
            style={{
              color: "#dc2626",
              padding: "12px",
              marginTop: "10px"
            }}
          >
            {error}
          </div>

        )}

        {/* Saving Message */}

        {saving && (

          <div
            role="status"
            style={{
              padding: "12px",
              color: "#2563eb"
            }}
          >
            Saving employee details. Please do not close this form.
          </div>

        )}

        {/* Navigation Buttons */}

        <div className="registration-actions">

          <button
            type="button"
            className="previous-btn"
            onClick={previousStep}
            disabled={step === 1 || saving}
          >
            Previous
          </button>

          <span>Step {step} of 5</span>

          <button
            type="submit"
            className="next-btn"
            disabled={saving}
          >

            {saving
              ? "Saving Employee..."
              : step === 5
                ? editEmployee
                  ? "Update Employee"
                  : "Save Employee"
                : "Next"}

          </button>

        </div>

      </form>

    </div>

  );

}

export default EmployeeForm;