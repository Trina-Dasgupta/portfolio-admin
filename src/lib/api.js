const API_URL = `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/admin`;

// Calls the admin API and returns its data, or throws with the message to show
export async function api(path, { method = "GET", body } = {}) {
  const res = await fetch(`${API_URL}${path}`, {
    method,
    credentials: "include",
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = await res.json();
  if (!res.ok || !json.success) {
    throw new Error(json.errors?.[0] || json.message || "Something went wrong");
  }
  return json.data;
}
