import { useCallback, useEffect, useRef, useState } from 'react';
import BlogEditor from './components/BlogEditor.jsx';
import BlogReader from './components/BlogReader.jsx';
import {
  createBlog,
  deleteBlog,
  fetchBlogs,
  getReadableApiError,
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
  const [brokenImages, setBrokenImages] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [errorSource, setErrorSource] = useState('load'); // 'load' | 'mutation'
  const [notice, setNotice] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [activeKeyword, setActiveKeyword] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  // 'list' | 'view' | 'create' | 'edit'
  const [mode, setMode] = useState('list');
  const [activeBlog, setActiveBlog] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  const requestIdRef = useRef(0);
  const controllerRef = useRef(null);

  const loadBlogs = useCallback(async (keyword = '') => {
    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;
    const reqId = requestIdRef.current + 1;
    requestIdRef.current = reqId;

    setLoading(true);
    setError('');
    setErrorSource('load');
    try {
      const data = await fetchBlogs(keyword, { signal: controller.signal });
      if (reqId !== requestIdRef.current) return;
      setBlogs(data);
    } catch (err) {
      if (
        err?.name === 'AbortError' ||
        err?.name === 'CanceledError' ||
        err?.code === 'ERR_CANCELED' ||
        reqId !== requestIdRef.current
      ) {
        return;
      }
      setError(getReadableApiError(err));
      setErrorSource('load');
    } finally {
      if (reqId === requestIdRef.current) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    loadBlogs(activeKeyword);
    return () => controllerRef.current?.abort();
  }, [activeKeyword, loadBlogs]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [mode, activeBlog?.id]);

  const visibleBlogs = blogs.filter(
    (blog) => selectedCategory === 'All' || blog.category === selectedCategory
  );

  const handleSearchSubmit = (event) => {
    event.preventDefault();
    setError('');
    setNotice('');
    setMode('list');
    setActiveBlog(null);
    const trimmed = searchInput.trim();
    if (trimmed === activeKeyword) {
      loadBlogs(trimmed);
    } else {
      setActiveKeyword(trimmed);
    }
  };

  const handleClearSearch = () => {
    setSearchInput('');
    setActiveKeyword('');
    setSelectedCategory('All');
    setError('');
    setNotice('');
  };

  const handleOpenCreate = () => {
    setActiveBlog(null);
    setMode('create');
    setNotice('');
    setError('');
  };

  const handleOpenView = (blog) => {
    setActiveBlog(blog);
    setMode('view');
    setNotice('');
    setError('');
  };

  const handleOpenEdit = (blog) => {
    setActiveBlog(blog);
    setMode('edit');
    setNotice('');
    setError('');
  };

  const handleSave = async (payload) => {
    setIsSaving(true);
    setError('');
    try {
      if (mode === 'edit' && payload.id != null) {
        const updated = await updateBlog(payload.id, payload);
        setActiveBlog(updated);
        setMode('view');
        setNotice(`Updated "${updated.title}".`);
        if (activeKeyword) {
          loadBlogs(activeKeyword);
        } else {
          setBlogs((prev) =>
            prev.map((item) =>
              String(item.id) === String(updated.id) ? updated : item
            )
          );
        }
      } else {
        const created = await createBlog(payload);
        setActiveBlog(created);
        setMode('view');
        setNotice(`Published "${created.title}".`);
        if (activeKeyword) {
          loadBlogs(activeKeyword);
        } else {
          setBlogs((prev) => [created, ...prev]);
        }
      }
    } catch (err) {
      setError(getReadableApiError(err));
      setErrorSource('mutation');
    } finally {
      setIsSaving(false);
    }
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
      setBlogs((prev) =>
        prev.filter((item) => String(item.id) !== String(blog.id))
      );
      if (activeBlog && String(activeBlog.id) === String(blog.id)) {
        setActiveBlog(null);
        setMode('list');
      }
      setNotice(`Deleted "${blog.title}".`);
    } catch (err) {
      setError(getReadableApiError(err));
      setErrorSource('mutation');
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
              setError('');
              setNotice('');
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
            {errorSource === 'load' ? (
              <button
                type="button"
                className="btn btn-sm btn-secondary"
                onClick={() => loadBlogs(activeKeyword)}
              >
                Retry
              </button>
            ) : (
              <button
                type="button"
                className="btn btn-sm btn-secondary"
                onClick={() => setError('')}
              >
                Dismiss
              </button>
            )}
          </div>
        )}

        {mode === 'create' || mode === 'edit' ? (
          <BlogEditor
            key={mode === 'edit' ? `edit-${activeBlog?.id}` : 'create'}
            initialBlog={mode === 'edit' ? activeBlog : null}
            onSave={handleSave}
            onCancel={() => {
              setError('');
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
            key={activeBlog.id}
            blog={activeBlog}
            onBack={() => {
              setActiveBlog(null);
              setMode('list');
              setError('');
            }}
            onEdit={handleOpenEdit}
            onDelete={handleDelete}
          />
        ) : (
          <>
            <section className="filter-bar" aria-label="Search and categories">
              <div className="category-tabs" role="group" aria-label="Categories">
                {CATEGORIES.map((category) => (
                  <button
                    key={category}
                    type="button"
                    aria-pressed={selectedCategory === category}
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
                  aria-label="Search articles by keyword"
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
                <p>
                  {USING_REMOTE_API
                    ? 'Fetching articles from JSON Server via Axios.'
                    : 'Loading articles...'}
                </p>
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
                {visibleBlogs.map((blog) => {
                  const safeImg = resolveMediaUrl(blog.imageUrl);
                  const showImg = safeImg && !brokenImages[safeImg];
                  return (
                    <article key={blog.id} className="blog-card">
                      <button
                        type="button"
                        className="card-media-btn"
                        onClick={() => handleOpenView(blog)}
                        aria-label={`Read ${blog.title}`}
                      >
                        {showImg ? (
                          <img
                            src={safeImg}
                            alt={blog.title}
                            className="card-image"
                            onError={() =>
                              setBrokenImages((prev) => ({
                                ...prev,
                                [safeImg]: true,
                              }))
                            }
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
                  );
                })}
              </div>
            )}
          </>
        )}
      </main>

      <footer className="blog-footer">
        <div className="container">
          <p>
            Margin &amp; Field &middot;{' '}
            {USING_REMOTE_API ? (
              <>
                React CRUD with <strong>Axios</strong> &amp;{' '}
                <strong>JSON Server</strong> (<code>db.json</code> on port 3001)
              </>
            ) : (
              <>Editorial Blog Application (CRUD)</>
            )}{' '}
            &middot; 1,000-word article limit
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;
