const ENV_API = import.meta.env.VITE_API_URL;

// Use relative /api when served via Vite dev proxy or directly by the Express backend.
// Only use an explicit VITE_API_URL override if configured.
export const API_BASE = ENV_API
  ? ENV_API.replace(/\/$/, '')
  : '/api';

export const BACKEND_ORIGIN = ENV_API
  ? ENV_API.replace(/\/api\/?$/, '')
  : '';

export function resolvePhotoUrl(photo) {
  if (!photo) return '';
  if (photo.startsWith('http://') || photo.startsWith('https://') || photo.startsWith('data:')) {
    return photo;
  }
  const normalized = photo.startsWith('/') ? photo : `/${photo}`;
  return BACKEND_ORIGIN ? `${BACKEND_ORIGIN}${normalized}` : normalized;
}

export async function apiRequest(path, options = {}) {
  const token = localStorage.getItem('token');
  const isFormData = options.body instanceof FormData;

  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers: {
        ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(options.headers || {})
      }
    });
  } catch (networkErr) {
    throw new Error(
      'Unable to reach the Chitkara Carpool server. Please make sure the backend (port 5000) and MongoDB are running.'
    );
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    if (response.status === 401 && token && !path.startsWith('/auth/login') && !path.startsWith('/auth/signup')) {
      localStorage.removeItem('token');
      localStorage.removeItem('currentUser');
      window.dispatchEvent(new CustomEvent('carpool:unauthorized'));
    }
    const err = new Error(data.message || `Request failed (${response.status})`);
    err.status = response.status;
    throw err;
  }

  return data;
}

export function formatRideDate(dateStr, options = { day: 'numeric', month: 'short', year: 'numeric' }) {
  if (!dateStr) return 'Date TBD';
  const parsed = dateStr.includes('T') ? new Date(dateStr) : new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString('en-IN', options);
}

export function formatRideTime(timeStr) {
  if (!timeStr) return 'Time TBD';
  const parts = String(timeStr).split(':');
  if (parts.length < 2) return timeStr;
  let hour = Number(parts[0]);
  const minute = parts[1];
  if (Number.isNaN(hour)) return timeStr;
  const period = hour >= 12 ? 'PM' : 'AM';
  hour = hour % 12 || 12;
  return `${hour}:${minute} ${period}`;
}

export function getInitials(name, fallback = 'S') {
  const clean = String(name || '').trim();
  if (!clean) return fallback;
  return clean
    .split(/\s+/)
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

export function todayDateString() {
  const d = new Date();
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}
