const API_URL = 'https://student-task-manager-braf.onrender.com/api/v1';

const request = async (endpoint, method = 'GET', body = null, token = null) => {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  
  const res = await fetch(`${API_URL}${endpoint}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : null
  });
  
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'Request failed');
  return data;
};

export const api = {
  register: (data) => request('/auth/register', 'POST', data),
  login: (data) => request('/auth/login', 'POST', data),
  getTasks: (token) => request('/tasks', 'GET', null, token),
  createTask: (data, token) => request('/tasks', 'POST', data, token),
  updateTask: (id, data, token) => request(`/tasks/${id}`, 'PUT', data, token),
  deleteTask: (id, token) => request(`/tasks/${id}`, 'DELETE', null, token),
};
