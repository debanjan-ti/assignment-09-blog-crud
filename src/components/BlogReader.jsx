import {
  estimateReadingTime,
  formatPostDate,
  getYouTubeEmbedUrl,
  resolveMediaUrl,
} from '../utils/blogHelpers.js';

function BlogReader({ blog, onBack, onEdit, onDelete }) {
  const youtubeEmbed = getYouTubeEmbedUrl(blog.videoUrl);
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

      {blog.imageUrl && (
        <figure className="reader-figure">
          <img src={resolveMediaUrl(blog.imageUrl)} alt={blog.title} className="reader-image" />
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
          ) : (
            <video src={blog.videoUrl} controls className="reader-video">
              Your browser does not support embedded video playback.
            </video>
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
