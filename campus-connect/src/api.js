const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';
const TOKEN_KEY = 'campus_token';
export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setSession = (token, user) => { localStorage.setItem(TOKEN_KEY, token); localStorage.setItem('campus_user', JSON.stringify(user)); };
export const clearSession = () => { localStorage.removeItem(TOKEN_KEY); localStorage.removeItem('campus_user'); };
export const getStoredUser = () => { try { return JSON.parse(localStorage.getItem('campus_user')); } catch { return null; } };
async function request(path, options = {}) {
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
  if (getToken()) headers.Authorization = `Bearer ${getToken()}`;
  const res = await fetch(`${API_URL}${path}`, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}
export const getEvents = (params = {}) => request(`/events?${new URLSearchParams(params)}`);
export const getEvent = (id) => request(`/events/${id}`);
export const register = (body) => request('/auth/register', { method: 'POST', body: JSON.stringify(body) });
export const login = (body) => request('/auth/login', { method: 'POST', body: JSON.stringify(body) });
export const getMe = () => request('/auth/me');
export const getMyRsvps = () => request('/users/me/rsvps');
export const rsvp = (id) => request(`/events/${id}/rsvp`, { method: 'POST' });
export const cancelRsvp = (id) => request(`/events/${id}/rsvp`, { method: 'DELETE' });
export const createEvent = (body) => request('/events', { method: 'POST', body: JSON.stringify(body) });
export const deleteEvent = (id) => request(`/events/${id}`, { method: 'DELETE' });
