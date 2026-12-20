const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3001";

export function getToken() {
  return localStorage.getItem("token");
}

export function getUser() {
  try {
    return JSON.parse(localStorage.getItem("user"));
  } catch {
    return null;
  }
}

export function saveSession({ accessToken, user }) {
  localStorage.setItem("token", accessToken);
  localStorage.setItem("user", JSON.stringify(user));
}

export function clearSession() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
}

async function request(path, body) {
  const token = getToken();
  const response = await fetch(API_URL + path, {
    method: body ? "POST" : "GET",
    headers: {
      ...(body ? { "Content-Type": "application/json" } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const message = Array.isArray(data?.message)
      ? data.message.join(", ")
      : data?.message || `Permintaan gagal (${response.status})`;
    const error = new Error(message);
    error.status = response.status;
    throw error;
  }
  return data;
}

export const register = (data) => request("/auth/register", data);
export const login = (data) => request("/auth/login", data);
export const getTasks = () => request("/tasks");
export const createTask = (task) => request("/tasks", task);
export const suggestPriority = (task) => request("/ai/suggest-priority", task);
