// In local development, requests go to /api and Vite proxies them to the server.
// When deployed, set VITE_API_URL to your hosted server's address, e.g.
// https://ego100-server.onrender.com/api
const BASE_URL = import.meta.env.VITE_API_URL || '/api';

async function request(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Request failed: ${res.status}`);
  }
  if (res.status === 204) return null;
  return res.json();
}

export const api = {
  getUsers: () => request('/users'),
  getUser: (id) => request(`/users/${id}`),
  createUser: (data) => request('/users', { method: 'POST', body: JSON.stringify(data) }),
  updateUser: (id, data) =>
    request(`/users/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  deleteUser: (id) => request(`/users/${id}`, { method: 'DELETE' }),
  addXp: (id, amount, reason) =>
    request(`/users/${id}/xp`, { method: 'POST', body: JSON.stringify({ amount, reason }) }),

  getQuests: (userId) => request(`/quests/user/${userId}`),
  createQuest: (data) => request('/quests', { method: 'POST', body: JSON.stringify(data) }),
  updateQuest: (id, data) =>
    request(`/quests/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  deleteQuest: (id) => request(`/quests/${id}`, { method: 'DELETE' }),
  completeQuest: (id) => request(`/quests/${id}/complete`, { method: 'POST' }),

  getWeeklyReviews: (userId) => request(`/weekly-reviews/user/${userId}`),
  createWeeklyReview: (data) =>
    request('/weekly-reviews', { method: 'POST', body: JSON.stringify(data) }),
  recalculateWeeklyReview: (id) =>
    request(`/weekly-reviews/${id}/recalculate`, { method: 'POST' }),
  lockWeeklyReview: (id) => request(`/weekly-reviews/${id}/lock`, { method: 'POST' }),

  getCompanion: (userId) => request(`/companions/user/${userId}`),
  getMoods: () => request('/companions/moods'),
  setVoicePack: (userId, voice_pack) =>
    request(`/companions/user/${userId}/voice-pack`, {
      method: 'PATCH',
      body: JSON.stringify({ voice_pack })
    })
};
