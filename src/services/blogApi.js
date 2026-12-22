import axios from 'axios';

const API_BASE_URL = 'http://localhost:3001';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 8000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export async function fetchBlogs(keyword = '') {
  const trimmed = keyword.trim();
  const params = trimmed ? { q: trimmed } : undefined;
  const response = await apiClient.get('/blogs', { params });
  const list = Array.isArray(response.data) ? response.data : [];
  return [...list].sort((a, b) =>
    String(b.createdAt || '').localeCompare(String(a.createdAt || ''))
  );
}

export async function createBlog(blogData) {
  const response = await apiClient.post('/blogs', blogData);
  return response.data;
}

export async function updateBlog(id, blogData) {
  const response = await apiClient.put(`/blogs/${id}`, blogData);
  return response.data;
}

export async function deleteBlog(id) {
  await apiClient.delete(`/blogs/${id}`);
  return id;
}

export function getReadableApiError(error) {
  if (error.code === 'ECONNABORTED') {
    return 'Request timed out while contacting JSON Server (http://localhost:3001).';
  }
  if (!error.response) {
    return 'Could not connect to JSON Server at http://localhost:3001. Start it with "npm.cmd run server" or "npm.cmd run dev:all" inside assignment-09.';
  }
  return `API request failed (HTTP ${error.response.status}): ${
    error.response.statusText || 'Server error'
  }.`;
}
