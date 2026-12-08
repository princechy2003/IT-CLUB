import api, { unwrap } from './api';

export const hackApi = {
  current: () => unwrap(api.get('/hackathons/current')),
  list: (params = {}) => unwrap(api.get('/hackathons', { params })),
  listAll: () => unwrap(api.get('/hackathons/all')),
  detail: (slug) => unwrap(api.get(`/hackathons/${slug}`)),
  create: (payload) => unwrap(api.post('/hackathons', payload)),
  update: (id, payload) => unwrap(api.patch(`/hackathons/${id}`, payload)),
  remove: (id) => unwrap(api.delete(`/hackathons/${id}`)),
  uploadHero: (file) => {
    const form = new FormData();
    form.append('hero', file);
    return unwrap(api.post('/hackathons/upload/hero', form, { headers: { 'Content-Type': 'multipart/form-data' } }));
  },
  leaderboard: (params = {}) => unwrap(api.get('/submissions/leaderboard/public', { params })),
  announcements: (params = {}) => unwrap(api.get('/content/announcements', { params })),
  settings: () => unwrap(api.get('/content/settings')),
  contact: (payload) => unwrap(api.post('/content/contact', payload)),
};

export default hackApi;
