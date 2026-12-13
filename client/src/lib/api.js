export const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000";

/** GET a JSON endpoint under the API, throwing the server's message on failure. */
export async function getJSON(path, { signal } = {}) {
  const res = await fetch(`${API_BASE}${path}`, { signal });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(
      body.error || body.message || `Request failed (${res.status})`,
    );
  }
  return body;
}
