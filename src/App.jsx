import { useCallback, useEffect, useState } from 'react';
import BlogEditor from './components/BlogEditor.jsx';
import BlogReader from './components/BlogReader.jsx';
import {
  API_BASE_URL,
  createBlog,
  deleteBlog,
  fetchBlogs,
  getReadableApiError,
  resetSeedBlogs,
  updateBlog,
  USING_REMOTE_API,
} from './services/blogApi.js';
import {
  CATEGORIES,
  countWords,
  estimateReadingTime,
  formatPostDate,
  getExcerpt,
  resolveMediaUrl,
} from './utils/blogHelpers.js';

function App() {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [activeKeyword, setActiveKeyword] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  // 'list' | 'view' | 'create' | 'edit'
  const [mode, setMode] = useState('list');
  const [activeBlog, setActiveBlog] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  const loadBlogs = useCallback(async (keyword = '') => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchBlogs(keyword);
      setBlogs(data);
    } catch (err) {
      setError(getReadableApiError(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBlogs(activeKeyword);
  }, [activeKeyword, loadBlogs]);

  const visibleBlogs = blogs.filter(
    (blog) => selectedCategory === 'All' || blog.category === selectedCategory
  );

  const handleSearchSubmit = (event) => {
    event.preventDefault();
    setMode('list');
    setActiveBlog(null);
    setActiveKeyword(searchInput.trim());
  };

  const handleClearSearch = () => {
    setSearchInput('');
    setActiveKeyword('');
    setSelectedCategory('All');
  };

  const handleOpenCreate = () => {
    setActiveBlog(null);
    setMode('create');
    setNotice('');
  };

  const handleOpenView = (blog) => {
    setActiveBlog(blog);
    setMode('view');
    setNotice('');
  };

  const handleOpenEdit = (blog) => {
    setActiveBlog(blog);
    setMode('edit');
    setNotice('');
  };

  const handleSave = async (payload) => {
    setIsSaving(true);
    setError('');
    try {
      if (mode === 'edit' && payload.id != null) {
        const updated = await updateBlog(payload.id, payload);
        setBlogs((prev) =>
          prev.map((item) => (item.id === updated.id ? updated : item))
        );
        setActiveBlog(updated);
        setMode('view');
        setNotice(`Updated "${updated.title}".`);
      } else {
        const created = await createBlog(payload);
        setBlogs((prev) => [created, ...prev]);
        setActiveBlog(created);
        setMode('view');
        setNotice(`Published "${created.title}".`);
      }
    } catch (err) {
      setError(getReadableApiError(err));
    } finally {
      setIsSaving(false);
    }
  };

  const handleResetDemo = async () => {
    const confirmed = window.confirm(
      'Reset the browser demo blog list back to the original db.json sample posts?'
    );
    if (!confirmed) return;
    const restored = await resetSeedBlogs();
    setBlogs(restored);
    setActiveBlog(null);
    setMode('list');
    setSearchInput('');
    setActiveKeyword('');
    setSelectedCategory('All');
    setNotice('Restored original sample posts from db.json.');
  };

  const handleDelete = async (blog) => {
    const confirmed = window.confirm(
      USING_REMOTE_API
        ? `Delete "${blog.title}" permanently from db.json?`
        : `Delete "${blog.title}" from this browser session?`
    );
    if (!confirmed) return;

    setError('');
    try {
      await deleteBlog(blog.id);
      setBlogs((prev) => prev.filter((item) => item.id !== blog.id));
      if (activeBlog?.id === blog.id) {
        setActiveBlog(null);
        setMode('list');
      }
      setNotice(`Deleted "${blog.title}".`);
    } catch (err) {
      setError(getReadableApiError(err));
    }
  };

  return (
    <div className="blog-shell">
      <header className="masthead">
        <div className="container masthead-inner">
          <button
            type="button"
            className="brand-btn"
            onClick={() => {
              setMode('list');
              setActiveBlog(null);
            }}
          >
            <span className="brand-title">Margin &amp; Field</span>
            <span className="brand-tagline">
              Essays on Travel, Tech &amp; Everyday Living
            </span>
          </button>

          <button
            type="button"
            className="btn btn-primary"
            onClick={handleOpenCreate}
          >
            + Write Story
          </button>
        </div>
      </header>

      <main className="container main-content">
        <div className="mode-strip">
          <span>
            {USING_REMOTE_API ? (
              <>
                Backend: <strong>Axios + JSON Server</strong> (<code>{API_BASE_URL}</code>)
              </>
            ) : (
              <>
                <strong>Live Browser Mode:</strong> Full CRUD works right here, seeded from <code>db.json</code> and saved in <code>localStorage</code>.
              </>
            )}
          </span>
          {!USING_REMOTE_API && (
            <button
              type="button"
              className="mode-reset-btn"
              onClick={handleResetDemo}
            >
              Reset Sample Posts
            </button>
          )}
        </div>

        {notice && (
          <div className="notice-banner" role="status">
            <span>{notice}</span>
            <button
              type="button"
              aria-label="Dismiss message"
              onClick={() => setNotice('')}
            >
              &times;
            </button>
          </div>
        )}

        {error && (
          <div className="error-banner" role="alert">
            <div>
              <strong>API Error:</strong> {error}
            </div>
            <button
              type="button"
              className="btn btn-sm btn-secondary"
              onClick={() => loadBlogs(activeKeyword)}
            >
              Retry
            </button>
          </div>
        )}

        {mode === 'create' || mode === 'edit' ? (
          <BlogEditor
            initialBlog={mode === 'edit' ? activeBlog : null}
            onSave={handleSave}
            onCancel={() => {
              if (mode === 'edit' && activeBlog) {
                setMode('view');
              } else {
                setMode('list');
              }
            }}
            isSaving={isSaving}
          />
        ) : mode === 'view' && activeBlog ? (
          <BlogReader
            blog={activeBlog}
            onBack={() => {
              setActiveBlog(null);
              setMode('list');
            }}
            onEdit={handleOpenEdit}
            onDelete={handleDelete}
          />
        ) : (
          <>
            <section className="filter-bar" aria-label="Search and categories">
              <div className="category-tabs" role="tablist">
                {CATEGORIES.map((category) => (
                  <button
                    key={category}
                    type="button"
                    role="tab"
                    aria-selected={selectedCategory === category}
                    className={
                      selectedCategory === category
                        ? 'cat-tab active'
                        : 'cat-tab'
                    }
                    onClick={() => setSelectedCategory(category)}
                  >
                    {category}
                  </button>
                ))}
              </div>

              <form className="search-form" onSubmit={handleSearchSubmit}>
                <input
                  type="search"
                  placeholder="Search articles by keyword..."
                  value={searchInput}
                  onChange={(event) => setSearchInput(event.target.value)}
                />
                <button type="submit" className="btn btn-primary">
                  Search
                </button>
                {(activeKeyword || selectedCategory !== 'All') && (
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={handleClearSearch}
                  >
                    Clear
                  </button>
                )}
              </form>
            </section>

            {loading ? (
              <div className="state-box" role="status" aria-live="polite">
                <div className="spinner" aria-hidden="true" />
                <h2>Loading stories...</h2>
                <p>Fetching articles from JSON Server via Axios.</p>
              </div>
            ) : visibleBlogs.length === 0 ? (
              <div className="state-box">
                <h2>No blog posts available</h2>
                <p>
                  {activeKeyword || selectedCategory !== 'All'
                    ? 'No articles matched your current search or category filter.'
                    : 'There are no stories published yet. Start by writing your first post.'}
                </p>
                {activeKeyword || selectedCategory !== 'All' ? (
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={handleClearSearch}
                  >
                    Show All Stories
                  </button>
                ) : (
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={handleOpenCreate}
                  >
                    Write First Story
                  </button>
                )}
              </div>
            ) : (
              <div className="blog-grid">
                {visibleBlogs.map((blog) => (
                  <article key={blog.id} className="blog-card">
                    <button
                      type="button"
                      className="card-media-btn"
                      onClick={() => handleOpenView(blog)}
                      aria-label={`Read ${blog.title}`}
                    >
                      {blog.imageUrl ? (
                        <img
                          src={resolveMediaUrl(blog.imageUrl)}
                          alt={blog.title}
                          className="card-image"
                        />
                      ) : (
                        <div className="card-image-placeholder">
                          <span>{blog.category}</span>
                        </div>
                      )}
                      {blog.videoUrl && (
                        <span className="video-pill">Includes Video</span>
                      )}
                    </button>

                    <div className="card-body">
                      <div className="card-meta-top">
                        <span className="cat-tag">{blog.category}</span>
                        <span className="read-time">
                          {estimateReadingTime(blog.content)} &middot;{' '}
                          {countWords(blog.content)} words
                        </span>
                      </div>

                      <h2 className="card-title">
                        <button
                          type="button"
                          onClick={() => handleOpenView(blog)}
                        >
                          {blog.title}
                        </button>
                      </h2>

                      <p className="card-excerpt">{getExcerpt(blog.content)}</p>

                      <div className="card-footer">
                        <span className="card-author">
                          {blog.author} &middot; {formatPostDate(blog.createdAt)}
                        </span>
                        <div className="card-actions">
                          <button
                            type="button"
                            className="action-link"
                            onClick={() => handleOpenView(blog)}
                          >
                            Read
                          </button>
                          <button
                            type="button"
                            className="action-link"
                            onClick={() => handleOpenEdit(blog)}
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            className="action-link action-danger"
                            onClick={() => handleDelete(blog)}
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </>
        )}
      </main>

      <footer className="blog-footer">
        <div className="container">
          <p>
            Margin &amp; Field &middot; React CRUD with <strong>Axios</strong>{' '}
            &amp; <strong>JSON Server</strong> (<code>db.json</code> on port
            3001) &middot; 1,000-word article limit
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;
