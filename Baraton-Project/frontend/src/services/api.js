// src/services/api.js
// Use the configured environment API URL (falls back to localhost for local dev).
const BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

let authToken = null;

export function setAuthToken(token) {
  authToken = token;
}

async function request(path, options = {}) {
  const headers = options.headers || {};

  if (!headers['Content-Type'] && !(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }

  if (authToken) {
    headers['Authorization'] = `Bearer ${authToken}`;
  }

  const res = await fetch(`${BASE_URL}${path}`, { ...options, headers });
  const text = await res.text();

  try {
    const data = text ? JSON.parse(text) : null;
    if (!res.ok) throw data || new Error(res.statusText);
    return data;
  } catch (err) {
    // Rethrow useful error
    if (!res.ok) throw new Error(text || res.statusText);
    throw err;
  }
}

// Auth routes
export const auth = {
  sync: () => request('/api/auth/sync', { method: 'POST' }),
};

// Users
export const users = {
  me: () => request('/api/users/me'),
  create: (data) => request('/api/users', { method: 'POST', body: JSON.stringify(data) }),
};

// Clubs
export const clubs = {
  list: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/api/clubs${qs ? `?${qs}` : ''}`);
  },
  get: (id) => request(`/api/clubs/${id}`),
  create: (data) => request(`/api/clubs`, { method: 'POST', body: JSON.stringify(data) }),
  update: (id, data) => request(`/api/clubs/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  remove: (id) => request(`/api/clubs/${id}`, { method: 'DELETE' }),
};

// Memberships
export const memberships = {
  requestJoin: (clubId) => request('/api/memberships', { method: 'POST', body: JSON.stringify({ clubId }) }),
  list: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/api/memberships${qs ? `?${qs}` : ''}`);
  },
  update: (membershipId, clubId, status) => request(`/api/memberships/${membershipId}`, { method: 'PUT', body: JSON.stringify({ clubId, status }) }),
  remove: (membershipId, clubId) => request(`/api/memberships/${membershipId}?clubId=${encodeURIComponent(clubId)}`, { method: 'DELETE' }),
};

// Attendance
export const attendance = {
  createSession: (data) => request('/api/attendance/sessions', { method: 'POST', body: JSON.stringify(data) }),
  listSessions: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/api/attendance/sessions${qs ? `?${qs}` : ''}`);
  },
  bulkRecords: (records) => request('/api/attendance/records', { method: 'POST', body: JSON.stringify(records) }),
  getRecords: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/api/attendance/records${qs ? `?${qs}` : ''}`);
  },
};

// Announcements
export const announcements = {
  create: (data) => request('/api/announcements', { method: 'POST', body: JSON.stringify(data) }),
  list: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/api/announcements${qs ? `?${qs}` : ''}`);
  },
};

// Admin
export const admin = {
  request: (path, options) => request(`/api/admin${path}`, options),
};

// Default export
export default { setAuthToken, auth, users, clubs, memberships, attendance, announcements, admin };