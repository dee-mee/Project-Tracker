// Vite uses import.meta.env.VITE_* — falls back to empty string (uses relative /api/ path)
const BASE = import.meta.env.VITE_API_URL || '';

async function req(method, path, body) {
  const opts = {
    method,
    headers: { 'Content-Type': 'application/json' },
  };
  if (body) opts.body = JSON.stringify(body);
  const res = await fetch(`${BASE}/api${path}`, opts);
  if (res.status === 204) return null;
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
}

export const api = {
  getProjects:     ()           => req('GET',    '/projects/'),
  createProject:   (data)       => req('POST',   '/projects/', data),
  getProject:      (id)         => req('GET',    `/projects/${id}/`),
  updateProject:   (id, data)   => req('PUT',    `/projects/${id}/`, data),
  deleteProject:   (id)         => req('DELETE', `/projects/${id}/`),
  getProjectStats: (id)         => req('GET',    `/projects/${id}/stats/`),

  getTasks:    (projectId)      => req('GET',    `/tasks/?project_id=${projectId}`),
  createTask:  (data)           => req('POST',   '/tasks/', data),
  updateTask:  (id, data)       => req('PUT',    `/tasks/${id}/`, data),
  deleteTask:  (id)             => req('DELETE', `/tasks/${id}/`),
  bulkUpdate:  (ids, done)      => req('POST',   '/tasks/bulk/update/', { ids, done }),

  getPhases:   (projectId)      => req('GET',    `/phases/?project_id=${projectId}`),
  createPhase: (data)           => req('POST',   '/phases/', data),
  updatePhase: (id, data)       => req('PUT',    `/phases/${id}/`, data),
  deletePhase: (id)             => req('DELETE', `/phases/${id}/`),
};
