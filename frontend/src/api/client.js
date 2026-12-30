const BASE_URL = `${import.meta.env.VITE_API_URL || ""}/api`;
const TOKEN_KEY = "bestroute.token";

export class ApiError extends Error {
  constructor(message, status, fieldErrors = {}) {
    super(message);
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

export const tokenStore = {
  get() { try { return localStorage.getItem(TOKEN_KEY); } catch { return null; } },
  set(token) { try { localStorage.setItem(TOKEN_KEY, token); } catch { /* private mode: session only */ } },
  clear() { try { localStorage.removeItem(TOKEN_KEY); } catch { /* nothing stored */ } }
};

let authToken = tokenStore.get();
let onUnauthorized = () => {};

export const setAuthToken = (token) => { authToken = token; };
export const setUnauthorizedHandler = (handler) => { onUnauthorized = handler; };

function toQuery(params = {}) {
  const entries = Object.entries(params).filter(([, value]) => value !== undefined && value !== "");
  return entries.length ? `?${new URLSearchParams(entries)}` : "";
}

export async function request(method, path, { params, body } = {}) {
  const sentToken = authToken;
  let response;
  try {
    response = await fetch(`${BASE_URL}${path}${toQuery(params)}`, {
      method,
      headers: {
        ...(body ? { "Content-Type": "application/json" } : {}),
        ...(sentToken ? { Authorization: `Bearer ${sentToken}` } : {})
      },
      body: body ? JSON.stringify(body) : undefined
    });
  } catch {
    throw new ApiError("Can't reach the server. Check your connection and that the API is running.", 0);
  }

  const payload = await response.json().catch(() => null);
  if (response.ok && payload) return payload;
  if (response.status === 401 && sentToken && sentToken === authToken) onUnauthorized();

  const fieldErrors = Object.fromEntries(
    Object.entries(payload?.details?.fieldErrors || {}).map(([field, messages]) => [field, messages[0]])
  );
  const fallback = response.status >= 500 ? "The server isn't responding. Try again in a moment." : "Something went wrong.";
  throw new ApiError(payload?.message || fallback, response.status, fieldErrors);
}

export const get = (path, params) => request("GET", path, { params });
export const post = (path, body) => request("POST", path, { body });
export const patch = (path, body) => request("PATCH", path, { body });
export const del = (path) => request("DELETE", path);

export const dataOf = (promise) => promise.then((payload) => payload.data);
