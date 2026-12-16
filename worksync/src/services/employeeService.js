import {
  API_BASE_URL,
  getAdminAuthorization,
  clearAdminAuth,
} from "./adminAuth";

// Maximum document size - 5 MB

const MAX_FILE_SIZE = 5 * 1024 * 1024;

// ======================================
// COMMON API REQUEST
// ======================================

async function apiRequest(
  path,
  { method = "GET", body, csrfToken } = {}
) {
  const authorization = getAdminAuthorization();

  if (!authorization) {
    throw new Error("Please login as Admin again.");
  }

  const headers = {
    Authorization: authorization,
    Accept: "application/json",
  };

  if (csrfToken) {
    headers["X-CSRF-TOKEN"] = csrfToken;
  }

  let requestBody;

  if (body instanceof FormData) {

    // Browser automatically sets multipart boundary

    requestBody = body;

  } else if (body !== undefined) {

    headers["Content-Type"] = "application/json";
    requestBody = JSON.stringify(body);

  }

  let response;

  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers,
      body: requestBody,

      // Retain CSRF session cookie

      credentials: "include",

      cache: "no-store",
    });

  } catch {

    throw new Error(
      method === "POST"
        ? "Connection interrupted. Check saved records before retrying."
        : "Unable to connect to WorkSync server."
    );

  }

  // Authentication Error

  if (response.status === 401) {

    clearAdminAuth();

    throw new Error(
      "Authentication failed. Please login again."
    );
  }

  // Security Error

  if (response.status === 403) {

    throw new Error(
      "Access denied or CSRF token invalid."
    );
  }

  // Backend Errors

  if (!response.ok) {

    const errorData = await response
      .json()
      .catch(() => ({}));

    if (response.status >= 500 && method === "POST") {
      throw new Error(
        "Server error. Verify saved records before retrying."
      );
    }

    throw new Error(
      errorData.message ||
      errorData.detail ||
      `Request failed (${response.status})`
    );
  }

  return response.json();
}

// ======================================
// GET CSRF TOKEN
// ======================================

export async function getCsrfToken() {

  const data = await apiRequest(
    "/employees/csrf-token"
  );

  if (!data.token) {

    throw new Error(
      "Unable to generate security token."
    );
  }

  return data.token;
}

// ======================================
// CREATE EMPLOYEE
// ======================================

export async function createEmployee(
  employee,
  csrfToken
) {

  if (
    String(employee.salary).trim() === "" ||
    !Number.isFinite(Number(employee.salary)) ||
    Number(employee.salary) < 0
  ) {
    throw new Error("Please enter a valid salary.");
  }

  const employeeData = {

    // Personal Details

    name: employee.name,
    email: employee.email,
    phone: employee.phone,
    dob: employee.dob,
    gender: employee.gender,
    address: employee.address,

    // Employment Details

    department: employee.department,
    designation: employee.designation,
    joiningDate: employee.joiningDate,
    salary: Number(employee.salary),
    employmentType: employee.employmentType,
    workLocation: employee.workLocation,
    workShift: employee.workShift,
    status: "Active",

  };

  return apiRequest("/employees/add", {
    method: "POST",
    body: employeeData,
    csrfToken,
  });
}

// ======================================
// SAVE BANK DETAILS
// ======================================

export async function saveBankDetails(
  employeeId,
  employee,
  csrfToken
) {

  const bankData = {

    accountHolder: employee.accountHolder,
    bankName: employee.bankName,
    accountNumber: employee.accountNumber,

    confirmAccountNumber:
      employee.confirmAccountNumber,

    ifscCode: employee.ifscCode,
    branchName: employee.branchName,
    accountType: employee.accountType,

  };

  return apiRequest(
    `/employees/${employeeId}/bank-details`,
    {
      method: "POST",
      body: bankData,
      csrfToken,
    }
  );
}

// ======================================
// PREPARE EMPLOYEE DOCUMENTS
// ======================================

export function getRegistrationDocuments(employee) {

  const documents = [
    {
      type: "AADHAAR_FRONT",
      file: employee.identityProof,
      required: true,
    },
    {
      type: "AADHAAR_BACK",
      file: employee.identityBack,
      required: true,
    },
    {
      type: "PAN_CARD",
      file: employee.panCard,
      required: true,
    },
    {
      type: "BANK_PASSBOOK",
      file: employee.bankPassbook,
      required: true,
    },
    {
      type: "EDUCATION_CERTIFICATE",
      file: employee.educationCertificate,
      required: false,
    },
    {
      type: "EXPERIENCE_CERTIFICATE",
      file: employee.experienceCertificate,
      required: false,
    },
    {
      type: "DRIVING_LICENCE",
      file: employee.drivingLicence,
      required: false,
    },
    {
      type: "RESUME",
      file: employee.resume,
      required: false,
    },
  ];

  for (const document of documents) {

    if (!document.file && document.required) {

      throw new Error(
        `${document.type} is mandatory.`
      );
    }

    if (document.file) {

      if (!(document.file instanceof File)) {

        throw new Error(
          `Please select a valid file for ${document.type}.`
        );
      }

      if (
        document.file.size === 0 ||
        document.file.size > MAX_FILE_SIZE
      ) {

        throw new Error(
          `${document.type} must be a non-empty file within 5 MB.`
        );
      }

      if (
        !/\.(pdf|jpg|jpeg|png)$/i.test(
          document.file.name
        )
      ) {

        throw new Error(
          `${document.type}: Only PDF, JPG and PNG allowed.`
        );
      }
    }
  }

  return documents.filter(
    (document) => document.file
  );
}

// ======================================
// UPLOAD EMPLOYEE DOCUMENT
// ======================================

export async function uploadEmployeeDocument(
  employeeId,
  documentType,
  file,
  csrfToken
) {

  const formData = new FormData();

  formData.append("file", file);
  formData.append("documentType", documentType);

  return apiRequest(
    `/employees/${employeeId}/documents`,
    {
      method: "POST",
      body: formData,
      csrfToken,
    }
  );
}

// ======================================
// SAVE EMERGENCY CONTACT
// ======================================

export async function saveEmergencyContact(
  employeeId,
  employee,
  csrfToken
) {

  const emergencyData = {

    emergencyName: employee.emergencyName,

    emergencyRelation: employee.relationship,

    emergencyPhone: employee.emergencyPhone,

    emergencyAddress: employee.emergencyAddress,

  };

  return apiRequest(
    `/employees/${employeeId}/emergency-contact`,
    {
      method: "POST",
      body: emergencyData,
      csrfToken,
    }
  );
}

// ======================================
// VALIDATE MANDATORY DOCUMENTS
// ======================================

export async function validateMandatoryDocuments(
  employeeId
) {

  return apiRequest(
    `/employees/${employeeId}/documents/validate`
  );
}