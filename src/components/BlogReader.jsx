import { useState } from 'react';
import {
  estimateReadingTime,
  formatPostDate,
  getYouTubeEmbedUrl,
  resolveMediaUrl,
} from '../utils/blogHelpers.js';

function BlogReader({ blog, onBack, onEdit, onDelete }) {
  const [imageFailed, setImageFailed] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);

  const safeImageUrl = resolveMediaUrl(blog.imageUrl);
  const youtubeEmbed = getYouTubeEmbedUrl(blog.videoUrl);
  const safeVideoUrl = resolveMediaUrl(blog.videoUrl);
  const paragraphs = (blog.content || '')
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean);

  return (
    <article className="reader-article">
      <div className="reader-toolbar">
        <button type="button" className="btn btn-secondary" onClick={onBack}>
          &larr; Back to Stories
        </button>
        <div className="reader-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => onEdit(blog)}
          >
            Edit
          </button>
          <button
            type="button"
            className="btn btn-danger-outline"
            onClick={() => onDelete(blog)}
          >
            Delete
          </button>
        </div>
      </div>

      <header className="reader-header">
        <span className="cat-tag">{blog.category}</span>
        <h1>{blog.title}</h1>
        <p className="reader-meta">
          By <strong>{blog.author}</strong> &middot;{' '}
          {formatPostDate(blog.createdAt)} &middot;{' '}
          {estimateReadingTime(blog.content)}
        </p>
      </header>

      {safeImageUrl && !imageFailed && (
        <figure className="reader-figure">
          <img
            src={safeImageUrl}
            alt={blog.title}
            className="reader-image"
            onError={() => setImageFailed(true)}
          />
        </figure>
      )}

      {blog.videoUrl && (
        <div className="reader-video-wrap">
          {youtubeEmbed ? (
            <iframe
              src={youtubeEmbed}
              title={`Video for ${blog.title}`}
              className="reader-iframe"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          ) : safeVideoUrl && !videoFailed ? (
            <video
              src={safeVideoUrl}
              controls
              className="reader-video"
              onError={() => setVideoFailed(true)}
            >
              Your browser does not support embedded video playback.
            </video>
          ) : (
            <p className="media-fallback-msg">
              Unable to load embedded video from the provided URL.
            </p>
          )}
        </div>
      )}

      <div className="reader-body">
        {paragraphs.map((paragraph, idx) => (
          <p key={idx}>{paragraph}</p>
        ))}
      </div>
    </article>
  );
}

export default BlogReader;
