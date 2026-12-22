import { useState } from 'react';
import { countWords, isValidMediaUrl, MAX_WORDS } from '../utils/blogHelpers.js';

const POST_CATEGORIES = ['Travel', 'Tech', 'Lifestyle'];

function BlogEditor({ initialBlog, onSave, onCancel, isSaving }) {
  const isEditing = Boolean(initialBlog);
  const [formData, setFormData] = useState(() => ({
    title: initialBlog?.title || '',
    author: initialBlog?.author || '',
    category: initialBlog?.category || 'Travel',
    imageUrl: initialBlog?.imageUrl || '',
    videoUrl: initialBlog?.videoUrl || '',
    content: initialBlog?.content || '',
  }));
  const [error, setError] = useState('');

  const wordCount = countWords(formData.content);
  const isOverLimit = wordCount > MAX_WORDS;
  const wordPct = Math.min(100, Math.round((wordCount / MAX_WORDS) * 100));

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (error) setError('');
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!formData.title.trim()) {
      setError('Please enter a blog title.');
      return;
    }
    if (!formData.author.trim()) {
      setError('Please enter an author name.');
      return;
    }
    if (!isValidMediaUrl(formData.imageUrl)) {
      setError('Image URL must be an http(s) URL or a relative path starting with /.');
      return;
    }
    if (!isValidMediaUrl(formData.videoUrl)) {
      setError('Video URL must be an http(s) URL or a relative path starting with /.');
      return;
    }
    if (wordCount === 0) {
      setError('Blog content cannot be empty.');
      return;
    }
    if (isOverLimit) {
      setError(
        `Blog content exceeds the maximum limit of ${MAX_WORDS} words (currently ${wordCount} words).`
      );
      return;
    }

    const now = new Date().toISOString();
    onSave({
      ...(initialBlog ? { id: initialBlog.id } : {}),
      title: formData.title.trim(),
      author: formData.author.trim(),
      category: formData.category,
      imageUrl: formData.imageUrl.trim(),
      videoUrl: formData.videoUrl.trim(),
      content: formData.content.trim(),
      createdAt: initialBlog?.createdAt || now,
      updatedAt: now,
    });
  };

  return (
    <section className="editor-card" aria-label={isEditing ? 'Edit blog post' : 'Add blog post'}>
      <div className="editor-head">
        <div>
          <h2>{isEditing ? 'Edit Story' : 'Write a New Story'}</h2>
          <p className="editor-sub">
            Supports text, optional image URL, and video URL (YouTube or direct
            MP4/WebM). Max {MAX_WORDS} words.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-secondary"
          disabled={isSaving}
          onClick={onCancel}
        >
          Cancel
        </button>
      </div>

      <form className="editor-form" onSubmit={handleSubmit} noValidate>
        {error && (
          <div className="alert-error" role="alert">
            {error}
          </div>
        )}

        <div className="form-grid">
          <div className="field form-full">
            <label htmlFor="blog-title">Headline *</label>
            <input
              id="blog-title"
              name="title"
              type="text"
              aria-required="true"
              placeholder="Write a clear, memorable title"
              value={formData.title}
              onChange={handleChange}
            />
          </div>

          <div className="field">
            <label htmlFor="blog-author">Author *</label>
            <input
              id="blog-author"
              name="author"
              type="text"
              aria-required="true"
              placeholder="e.g., Debanjan Das"
              value={formData.author}
              onChange={handleChange}
            />
          </div>

          <div className="field">
            <label htmlFor="blog-category">Category</label>
            <select
              id="blog-category"
              name="category"
              value={formData.category}
              onChange={handleChange}
            >
              {POST_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="field">
            <label htmlFor="blog-image">Image URL (optional)</label>
            <input
              id="blog-image"
              name="imageUrl"
              type="text"
              inputMode="url"
              placeholder="https://... or /images/travel-hills.svg"
              value={formData.imageUrl}
              onChange={handleChange}
            />
          </div>

          <div className="field">
            <label htmlFor="blog-video">Video URL (optional)</label>
            <input
              id="blog-video"
              name="videoUrl"
              type="text"
              inputMode="url"
              placeholder="YouTube link or direct .mp4 / .webm URL"
              value={formData.videoUrl}
              onChange={handleChange}
            />
          </div>

          <div className="field form-full">
            <div className="word-label-row">
              <label htmlFor="blog-content">Article Content *</label>
              <span
                className={
                  isOverLimit
                    ? 'word-counter over'
                    : wordCount >= 900
                    ? 'word-counter warn'
                    : 'word-counter'
                }
              >
                {wordCount} / {MAX_WORDS} words
              </span>
            </div>
            <textarea
              id="blog-content"
              name="content"
              rows="10"
              aria-required="true"
              aria-invalid={isOverLimit}
              placeholder="Draft your article here... (Use blank lines between paragraphs)"
              value={formData.content}
              onChange={handleChange}
              className={isOverLimit ? 'input-over' : ''}
            />
            <div className="word-bar-track" aria-hidden="true">
              <div
                className={
                  isOverLimit
                    ? 'word-bar-fill over'
                    : wordCount >= 900
                    ? 'word-bar-fill warn'
                    : 'word-bar-fill'
                }
                style={{ width: `${wordPct}%` }}
              />
            </div>
            {isOverLimit && (
              <p className="field-error" role="alert">
                Please trim {wordCount - MAX_WORDS} word
                {wordCount - MAX_WORDS === 1 ? '' : 's'} to stay within the{' '}
                {MAX_WORDS}-word limit.
              </p>
            )}
          </div>
        </div>

        <div className="editor-actions">
          <button
            type="button"
            className="btn btn-secondary"
            disabled={isSaving}
            onClick={onCancel}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="btn btn-primary"
            disabled={isSaving || isOverLimit}
          >
            {isSaving
              ? 'Saving...'
              : isEditing
              ? 'Save Changes'
              : 'Publish Story'}
          </button>
        </div>
      </form>
    </section>
  );
}

export default BlogEditor;
