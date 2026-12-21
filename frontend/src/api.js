// Small fetch wrapper: adds the JWT, parses JSON and throws readable errors
const BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

async function request(path, { method = 'GET', body, token } = {}) {
  const res = await fetch(BASE + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'Request failed');
  return data;
}

export const api = {
  signup: (body) => request('/auth/signup', { method: 'POST', body }),
  login: (body) => request('/auth/login', { method: 'POST', body }),
  getPosts: (page) => request(`/posts?page=${page}&limit=5`),
  createPost: (body, token) => request('/posts', { method: 'POST', body, token }),
  toggleLike: (id, token) => request(`/posts/${id}/like`, { method: 'POST', token }),
  addComment: (id, text, token) => request(`/posts/${id}/comments`, { method: 'POST', body: { text }, token }),
};
