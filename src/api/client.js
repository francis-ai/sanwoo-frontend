const configuredBaseUrl = import.meta.env.VITE_API_BASE_URL?.trim();
const apiBaseUrl = (import.meta.env.PROD ? "/api" : configuredBaseUrl || "/api").replace(/\/+$/, "");

export const isApiConfigured = Boolean(configuredBaseUrl) || import.meta.env.PROD;

export class ApiError extends Error {
  constructor(message, status = 0) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export async function apiRequest(path, options = {}) {
  if (!isApiConfigured) {
    throw new ApiError("API is not configured. Set VITE_API_BASE_URL to your backend URL.");
  }

  const headers = new Headers(options.headers);
  if (options.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(`${apiBaseUrl}${path}`, {
    ...options,
    headers,
    credentials: "include",
  });
  const responseText = response.status === 204 ? "" : await response.text();
  const payload = responseText ? JSON.parse(responseText) : null;

  if (!response.ok) {
    const message = payload?.message || `Request failed with status ${response.status}.`;
    throw new ApiError(message, response.status);
  }

  return payload;
}

export function unwrapResource(payload, resourceName) {
  const resource = payload?.data ?? payload;
  if (!resource || typeof resource !== "object" || Array.isArray(resource)) {
    throw new ApiError(`The ${resourceName} response was not in the expected format.`);
  }
  return resource;
}

export function unwrapList(payload, resourceName) {
  const resource = payload?.data ?? payload;
  if (!Array.isArray(resource)) {
    throw new ApiError(`The ${resourceName} response must be a list.`);
  }
  return resource;
}
