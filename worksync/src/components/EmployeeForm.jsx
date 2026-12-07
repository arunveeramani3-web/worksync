
import { useState } from "react";
import PersonalDetails from "./PersonalDetails";
import EmploymentDetails from "./EmploymentDetails";
import BankDetails from "./BankDetails";
import DocumentUpload from "./DocumentUpload";
import EmergencyContact from "./EmergencyContact";

function EmployeeForm({ onClose, onSave, editEmployee }) {

  const [step, setStep] = useState(1);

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

    confirmAccountNumber: editEmployee?.accountNumber || ""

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

    setEmployee(prev => ({
      ...prev,
      [name]: value
    }));

  };


  // Next Step Function

  const nextStep = (e) => {

    e.preventDefault();


    // Bank Account Validation

    if (step === 3) {

      if (
        employee.accountNumber !==
        employee.confirmAccountNumber
      ) {

        alert("Account numbers do not match!");
        return;

      }

    }


    // Document Validation

    if (step === 4) {

      if (!employee.identityProof) {

        alert("Please upload Identity Proof");
        return;

      }

      if (!employee.panCard) {

        alert("Please upload PAN Card");
        return;

      }

      if (!employee.bankPassbook) {

        alert("Please upload Bank Passbook");
        return;

      }

    }


    // Move to Next Step

    if (step < 5) {

      setStep(step + 1);

    } else {

      // Save or Update Employee

      if (typeof onSave !== "function") {

        alert("Save function is not connected!");
        return;

      }

      const {
        confirmAccountNumber,
        ...employeeData
      } = employee;

      onSave(employeeData);


      // Success Message

      alert(
        editEmployee
          ? "Employee Updated Successfully!"
          : "Employee Registered Successfully!"
      );

    }

  };


  // Previous Step Function

  const previousStep = () => {

    if (step > 1) {

      setStep(step - 1);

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
              step >= index + 1 ? "active-step" : ""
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

      <form onSubmit={nextStep}>

        <div className="registration-content">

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


        {/* Navigation Buttons */}

        <div className="registration-actions">

          <button
            type="button"
            className="previous-btn"
            onClick={previousStep}
            disabled={step === 1}
          >
            Previous
          </button>

          <span>Step {step} of 5</span>

          <button
            type="submit"
            className="next-btn"
          >

            {step === 5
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
