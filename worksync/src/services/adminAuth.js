const API_BASE_URL = "http://localhost:8080/api";

let adminAuthorization = null;

// Authenticate Admin with Spring Boot

export async function authenticateAdmin(password) {
  clearAdminAuth();

  const credentials = new TextEncoder().encode(
    `admin:${password}`
  );

  const authorization =
    "Basic " + btoa(String.fromCharCode(...credentials));

  let response;

  try {
    response = await fetch(
      `${API_BASE_URL}/employees/count`,
      {
        method: "GET",
        headers: {
          Authorization: authorization,
          Accept: "application/json",
        },
        credentials: "omit",
        cache: "no-store",
      }
    );
  } catch {
    throw new Error(
      "Unable to connect to WorkSync server. Please check the backend."
    );
  }

  if (response.status === 401 || response.status === 403) {
    throw new Error("Invalid email or password");
  }

  if (!response.ok) {
    throw new Error(
      "Server error. Please try again."
    );
  }

  adminAuthorization = authorization;

  return true;
}

// Get Admin Authentication for Future API Requests

export function getAdminAuthorization() {
  return adminAuthorization;
}

// Clear Admin Authentication

export function clearAdminAuth() {
  adminAuthorization = null;
}

export { API_BASE_URL };