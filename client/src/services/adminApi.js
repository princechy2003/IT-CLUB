import api, { unwrap } from './api';

export const adminApi = {
  stats: () => unwrap(api.get('/admin/stats')),
  analytics: (params = {}) => unwrap(api.get('/admin/analytics', { params })),

  users: (params = {}) => unwrap(api.get('/admin/users', { params })),
  updateUser: (id, payload) => unwrap(api.patch(`/admin/users/${id}`, payload)),
  removeUser: (id) => unwrap(api.delete(`/admin/users/${id}`)),

  settings: () => unwrap(api.get('/admin/settings')),
  saveSettings: (payload) => unwrap(api.put('/admin/settings', payload)),

  announcements: () => unwrap(api.get('/admin/announcements')),
  createAnnouncement: (payload) => unwrap(api.post('/admin/announcements', payload)),
  updateAnnouncement: (id, payload) => unwrap(api.patch(`/admin/announcements/${id}`, payload)),
  removeAnnouncement: (id) => unwrap(api.delete(`/admin/announcements/${id}`)),

  contacts: (params = {}) => unwrap(api.get('/admin/contacts', { params })),
  replyContact: (id, payload) => unwrap(api.post(`/admin/contacts/${id}/reply`, payload)),
  updateContact: (id, payload) => unwrap(api.patch(`/admin/contacts/${id}`, payload)),
  removeContact: (id) => unwrap(api.delete(`/admin/contacts/${id}`)),

  judges: (params = {}) => unwrap(api.get('/judges', { params })),
  createJudge: (payload) => unwrap(api.post('/judges', payload)),
  updateJudge: (id, payload) => unwrap(api.patch(`/judges/${id}`, payload)),
  removeJudge: (id) => unwrap(api.delete(`/judges/${id}`)),
  judgeProfile: () => unwrap(api.get('/judges/me')),

  exportCsv: (kind) => api.get(`/admin/export/${kind}.csv`, { responseType: 'blob' }),
  setCheckIn: (id, checkedIn) =>
    unwrap(api.patch(`/admin/teams/${id}/check-in`, { checked_in: checkedIn })),

  upload: (file, folder = 'misc') => {
    const form = new FormData();
    form.append('image', file);
    form.append('folder', folder);
    return unwrap(api.post('/admin/upload', form, { headers: { 'Content-Type': 'multipart/form-data' } }));
  },
};

export default adminApi;
