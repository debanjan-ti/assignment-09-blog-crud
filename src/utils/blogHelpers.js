export const MAX_WORDS = 1000;

export const CATEGORIES = ['All', 'Travel', 'Tech', 'Lifestyle'];

export function countWords(text) {
  const trimmed = (text || '').trim();
  if (!trimmed) return 0;
  // Split em/en-dashes into separate words and ignore standalone punctuation tokens
  const matches = trimmed
    .replace(/[—–]/g, ' ')
    .match(/[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu);
  return matches ? matches.length : 0;
}

export function estimateReadingTime(text) {
  const words = countWords(text);
  const minutes = Math.max(1, Math.ceil(words / 200));
  return `${minutes} min read`;
}

export function formatPostDate(isoStr) {
  if (!isoStr) return '';
  const date = new Date(isoStr);
  if (Number.isNaN(date.getTime())) return isoStr;
  return date.toLocaleDateString('en-US', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function getExcerpt(text, maxLength = 155) {
  const cleaned = (text || '').replace(/\s+/g, ' ').trim();
  if (cleaned.length <= maxLength) return cleaned;
  return `${cleaned.slice(0, maxLength).trimEnd()}…`;
}

export function isValidMediaUrl(url) {
  const trimmed = (url || '').trim();
  if (!trimmed) return true;
  // Single-slash relative path (reject protocol-relative '//...')
  if (/^\/(?!\/)/.test(trimmed)) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function getYouTubeEmbedUrl(url) {
  if (!url) return null;
  let parsed;
  try {
    parsed = new URL(url.trim());
  } catch {
    return null;
  }
  const host = parsed.hostname.toLowerCase().replace(/^www\./, '');
  let videoId = '';

  if (host === 'youtu.be') {
    videoId = parsed.pathname.split('/').filter(Boolean)[0] || '';
  } else if (host === 'youtube.com' || host === 'm.youtube.com') {
    if (parsed.pathname === '/watch') {
      videoId = parsed.searchParams.get('v') || '';
    } else {
      const match = parsed.pathname.match(/^\/(?:embed|shorts)\/([^/]+)/);
      videoId = match ? match[1] : '';
    }
  } else {
    return null;
  }

  return /^[A-Za-z0-9_-]{11}$/.test(videoId)
    ? `https://www.youtube.com/embed/${videoId}`
    : null;
}

export function resolveMediaUrl(url) {
  if (!url) return '';
  const trimmed = url.trim();
  if (!isValidMediaUrl(trimmed)) return '';

  const base = import.meta.env.BASE_URL || '/';
  if (/^\/(?!\/)/.test(trimmed)) {
    if (base !== '/' && trimmed.startsWith(base)) {
      return trimmed;
    }
    return `${base}${trimmed.slice(1)}`;
  }
  return trimmed;
}
