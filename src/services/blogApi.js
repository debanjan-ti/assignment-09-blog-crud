import axios from 'axios';
import seedData from '../../db.json';

const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '[::1]']);
const STORAGE_KEY = 'margin_and_field_blogs_v1';

const ENV_API_BASE = (import.meta.env.VITE_API_BASE_URL || '').trim();
const IS_LOCAL_DEV =
  typeof window !== 'undefined' && LOCAL_HOSTS.has(window.location.hostname);

export const USING_REMOTE_API = Boolean(ENV_API_BASE) || IS_LOCAL_DEV;
export const API_BASE_URL = ENV_API_BASE || 'http://localhost:3001';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 8000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// In-memory backup used when localStorage is unavailable or blocked
let memoryBlogsCache = null;

function sortNewestFirst(list) {
  return [...list].sort((a, b) =>
    String(b.createdAt || '').localeCompare(String(a.createdAt || ''))
  );
}

function readLocalBlogs() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw !== null) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        memoryBlogsCache = parsed;
        return parsed;
      }
    }
  } catch {
    // fall through to memory cache
  }
  if (memoryBlogsCache !== null) {
    return memoryBlogsCache;
  }
  const initial = Array.isArray(seedData?.blogs) ? seedData.blogs : [];
  writeLocalBlogs(initial);
  return initial;
}

function writeLocalBlogs(blogs) {
  memoryBlogsCache = blogs;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(blogs));
  } catch {
    // ignore storage errors; memoryBlogsCache remains up to date
  }
}

function simulateDelay(ms = 140) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function fetchBlogs(keyword = '', { signal } = {}) {
  const trimmed = keyword.trim();

  if (USING_REMOTE_API) {
    const params = trimmed ? { q: trimmed } : undefined;
    const response = await apiClient.get('/blogs', { params, signal });
    const list = Array.isArray(response.data) ? response.data : [];
    return sortNewestFirst(list);
  }

  await simulateDelay(140);
  if (signal?.aborted) {
    const err = new Error('aborted');
    err.name = 'CanceledError';
    throw err;
  }
  const all = readLocalBlogs();
  if (!trimmed) return sortNewestFirst(all);
  const q = trimmed.toLowerCase();
  return sortNewestFirst(
    all.filter((blog) =>
      [blog.title, blog.author, blog.category, blog.content].some((field) =>
        String(field || '')
          .toLowerCase()
          .includes(q)
      )
    )
  );
}

export async function createBlog(blogData) {
  if (USING_REMOTE_API) {
    const response = await apiClient.post('/blogs', blogData);
    return response.data;
  }

  await simulateDelay(120);
  const all = readLocalBlogs();
  const maxId = all.reduce((max, item) => {
    const numeric = Number(item.id);
    return Number.isFinite(numeric) ? Math.max(max, numeric) : max;
  }, 0);
  const created = { ...blogData, id: maxId + 1 };
  writeLocalBlogs([created, ...all]);
  return created;
}

export async function updateBlog(id, blogData) {
  if (USING_REMOTE_API) {
    const response = await apiClient.put(`/blogs/${encodeURIComponent(id)}`, blogData);
    return response.data;
  }

  await simulateDelay(120);
  const all = readLocalBlogs();
  const exists = all.some((item) => String(item.id) === String(id));
  if (!exists) {
    const err = new Error('Blog post not found.');
    err.response = { status: 404, statusText: 'Not Found' };
    throw err;
  }
  const updated = { ...blogData, id };
  writeLocalBlogs(
    all.map((item) => (String(item.id) === String(id) ? updated : item))
  );
  return updated;
}

export async function deleteBlog(id) {
  if (USING_REMOTE_API) {
    await apiClient.delete(`/blogs/${encodeURIComponent(id)}`);
    return id;
  }

  await simulateDelay(100);
  const all = readLocalBlogs();
  writeLocalBlogs(all.filter((item) => String(item.id) !== String(id)));
  return id;
}

export function getReadableApiError(error) {
  if (error.code === 'ECONNABORTED') {
    return `Request timed out while contacting JSON Server (${API_BASE_URL}).`;
  }
  if (!error.response) {
    return `Could not connect to JSON Server at ${API_BASE_URL}. Start it with "npm run server" or "npm run dev:all".`;
  }
  return `API request failed (HTTP ${error.response.status}): ${
    error.response.statusText || 'Server error'
  }.`;
}
