
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

// Reusable function for communicating with the FastAPI backend
export async function apiRequest(
  endpoint,
  {
    method = "GET",
    body,
    token,
  } = {}
) {
  // Prepare request headers
  const headers = {
    Accept: "application/json",
  };

  // Add JSON content type when sending a request body
  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  // Add JWT authentication when a token is provided
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  // Temporary debugging information
console.log("API SERVICE CALLED");
console.log("API URL:", `${API_BASE_URL}${endpoint}`);

  // Send the request to our backend
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    method,
    headers,
    ...(body !== undefined
      ? { body: JSON.stringify(body) }
      : {}),
  });

  // Read the backend response
  const data =
    response.status === 204
      ? null
      : await response.json().catch(() => null);

  // Handle unsuccessful responses
  if (!response.ok) {
    throw new Error(
      data?.detail || `Request failed with status ${response.status}`
    );
  }

  return data;
}
