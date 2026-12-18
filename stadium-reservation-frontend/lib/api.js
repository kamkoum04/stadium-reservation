// Lightweight API client for the Spring Boot backend.
// Reads NEXT_PUBLIC_API_URL (default http://localhost:8081).
// JWT is stored in localStorage under "statium_auth".

export const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8081";

function getAuth() {
  if (typeof window === "undefined") return null;
  try {
    return JSON.parse(localStorage.getItem("statium_auth") || "null");
  } catch {
    return null;
  }
}

function authHeader() {
  const a = getAuth();
  return a?.token ? { Authorization: `Bearer ${a.token}` } : {};
}

async function handle(res) {
  const ct = res.headers.get("content-type") || "";
  const body = ct.includes("application/json")
    ? await res.json().catch(() => null)
    : await res.text().catch(() => "");
  if (!res.ok) {
    const msg =
      (body && (body.message || body.error)) ||
      (typeof body === "string" && body) ||
      `Request failed (${res.status})`;
    throw new Error(msg);
  }
  return body;
}

export async function apiGet(path) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { ...authHeader() },
    cache: "no-store",
  });
  return handle(res);
}

export async function apiJson(path, method, body) {
  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers: { "Content-Type": "application/json", ...authHeader() },
    body: body == null ? undefined : JSON.stringify(body),
  });
  return handle(res);
}

export async function apiMultipart(path, method, parts) {
  // parts: { fieldName: { json?: object, file?: File, value?: string } }
  const fd = new FormData();
  for (const [k, v] of Object.entries(parts)) {
    if (v == null) continue;
    if (v.json !== undefined) {
      fd.append(
        k,
        new Blob([JSON.stringify(v.json)], { type: "application/json" })
      );
    } else if (v.file) {
      fd.append(k, v.file);
    } else if (v.value !== undefined) {
      fd.append(k, v.value);
    }
  }
  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers: { ...authHeader() }, // do NOT set Content-Type, browser sets boundary
    body: fd,
  });
  return handle(res);
}

// ---- Auth ----------------------------------------------------------------
export const auth = {
  register: (data) => apiJson("/auth/register", "POST", data),
  login: (email, password) =>
    apiJson("/auth/login", "POST", { email, password }),
  refresh: (refreshToken) =>
    apiJson("/auth/refresh", "POST", { refreshToken }),
};

// ---- Public --------------------------------------------------------------
export const publicApi = {
  stadiums: () => apiGet("/public/stadiums"),
  stadium: (id) => apiGet(`/public/stadium/${id}`),
  matches: () => apiGet("/public/FootballMatch"),
  match: (id) => apiGet(`/public/footballMatch/${id}`),
  matchSeats: (id) => apiGet(`/public/matchSeat/${id}`),
  myTickets: (userId) => apiGet(`/public/ticket/${userId}`),
  reserve: (payload) => apiJson("/public/reserve", "POST", payload),
  addStadium: (dto, file) =>
    apiMultipart("/public/stadium/addStadium", "POST", {
      stadiumDto: { json: dto },
      file: { file },
    }),
  addMatch: (dto, equipe1Logo, equipe2Logo) =>
    apiMultipart("/public/footballMatch/addFootball", "POST", {
      footballMatchDto: { json: dto },
      equipe1Logo: { file: equipe1Logo },
      equipe2Logo: { file: equipe2Logo },
    }),
};

// ---- Admin ---------------------------------------------------------------
export const admin = {
  users: () => apiGet("/admin/user"),
  tickets: () => apiGet("/admin/ticket"),
  deleteUser: (id) => apiJson(`/admin/user/${id}`, "DELETE"),
};

// Build a URL to a backend-served static image (e.g. uploaded logo).
export function staticUrl(path) {
  if (!path) return null;
  if (path.startsWith("http")) return path;
  return `${API_BASE}${path.startsWith("/") ? "" : "/"}${path}`;
}
