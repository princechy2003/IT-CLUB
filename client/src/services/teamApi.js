import api, { unwrap } from './api';

const asForm = (payload) => {
  const form = new FormData();
  Object.entries(payload).forEach(([key, value]) => {
    if (key === 'screenshots') return;
    if (value === undefined || value === null) return;
    if (Array.isArray(value)) value.forEach((item) => form.append(`${key}[]`, item));
    else form.append(key, value);
  });
  (payload.screenshots || []).forEach((file) => form.append('screenshots', file));
  return form;
};

export const teamApi = {
  myTeam: (params = {}) => unwrap(api.get('/teams/my', { params })),
  create: (payload) => unwrap(api.post('/teams', payload)),
  join: (payload) => unwrap(api.post('/teams/join', payload)),
  detail: (id) => unwrap(api.get(`/teams/${id}`)),
  update: (id, payload) => unwrap(api.patch(`/teams/${id}`, payload)),
  addMember: (id, payload) => unwrap(api.post(`/teams/${id}/members`, payload)),
  removeMember: (id, memberId) => unwrap(api.delete(`/teams/${id}/members/${memberId}`)),
  regenerateInvite: (id) => unwrap(api.post(`/teams/${id}/invite`)),
  list: (params = {}) => unwrap(api.get('/teams', { params })),
  setStatus: (id, payload) => unwrap(api.patch(`/teams/${id}/status`, payload)),
  remove: (id) => unwrap(api.delete(`/teams/${id}`)),
  certificate: (code) => unwrap(api.get(`/teams/certificate/${code}`)),
};

export const submissionApi = {
  mine: () => unwrap(api.get('/submissions/my')),
  summary: () => unwrap(api.get('/submissions/summary')),
  submit: (payload) => unwrap(api.post('/submissions', asForm(payload), {
    headers: { 'Content-Type': 'multipart/form-data' },
  })),
  list: (params = {}) => unwrap(api.get('/submissions', { params })),
  detail: (id) => unwrap(api.get(`/submissions/${id}`)),
  score: (id, payload) => unwrap(api.post(`/submissions/${id}/score`, payload)),
  setStatus: (id, payload) => unwrap(api.patch(`/submissions/${id}/status`, payload)),
};

export default teamApi;
