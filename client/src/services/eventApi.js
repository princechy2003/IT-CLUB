import api, { unwrap } from './api';

export const eventApi = {
  list: (params = {}) => unwrap(api.get('/events', { params })),
  listAdmin: (params = {}) => unwrap(api.get('/events/admin/all', { params })),
  detail: (slug) => unwrap(api.get(`/events/${slug}`)),
  register: (slug, payload) => unwrap(api.post(`/events/${slug}/register`, payload)),
  myRegistrations: () => unwrap(api.get('/events/registration/mine')),
  create: (payload) => unwrap(api.post('/events', payload)),
  update: (id, payload) => unwrap(api.patch(`/events/${id}`, payload)),
  remove: (id) => unwrap(api.delete(`/events/${id}`)),
  uploadCover: (file) => {
    const form = new FormData();
    form.append('cover', file);
    return unwrap(api.post('/events/upload/cover', form, { headers: { 'Content-Type': 'multipart/form-data' } }));
  },
};

export default eventApi;
