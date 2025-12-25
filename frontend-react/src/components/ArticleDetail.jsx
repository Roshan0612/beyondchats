import { useEffect, useState } from 'react';
import { fetchArticle, deleteArticle } from '../api';
import './ArticleDetail.css';

export default function ArticleDetail({ articleId, onBack }) {
  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    setLoading(true);
    fetchArticle(articleId)
      .then(data => {
        setArticle(data);
        setError(null);
      })
      .catch(err => {
        setError('Failed to load article: ' + err.message);
      })
      .finally(() => setLoading(false));
  }, [articleId]);

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this article?')) {
      return;
    }

    setDeleting(true);
    try {
      await deleteArticle(articleId);
      onBack();
    } catch (err) {
      setError('Failed to delete article: ' + err.message);
      setDeleting(false);
    }
  };

  if (error) {
    return (
      <div className="article-detail">
        <button className="back-btn" onClick={onBack}>← Back</button>
        <div className="error">{error}</div>
      </div>
    );
  }

  if (loading || !article) {
    return (
      <div className="article-detail">
        <button className="back-btn" onClick={onBack}>← Back</button>
        <div className="loading">Loading article...</div>
      </div>
    );
  }

  return (
    <div className="article-detail">
      <button className="back-btn" onClick={onBack}>← Back</button>

      <article className="article-content">
        <div className="article-header">
          <h1>{article.title}</h1>
          <div className="article-badges">
            {article.is_updated && (
              <span className="badge badge-updated">Updated by LLM</span>
            )}
            {!article.is_updated && (
              <span className="badge badge-original">Original</span>
            )}
          </div>
        </div>

        <div className="article-meta">
          <span className="date">
            {new Date(article.created_at).toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            })}
          </span>
          {article.updated_at !== article.created_at && (
            <span className="updated-date">
              Updated: {new Date(article.updated_at).toLocaleDateString()}
            </span>
          )}
        </div>

        <a href={article.source_url} target="_blank" rel="noopener noreferrer" className="source-link">
          View original source
        </a>

        <div className="article-body">
          {article.content.split('\n').map((paragraph, idx) => (
            paragraph.trim() && <p key={idx}>{paragraph}</p>
          ))}
        </div>

        {article.references && (
          <div className="article-references">
            <h3>References</h3>
            <ul>
              {article.references.split('\n').map((ref, idx) => (
                ref.trim() && <li key={idx}>{ref}</li>
              ))}
            </ul>
          </div>
        )}
      </article>

      <div className="article-actions">
        <button 
          className="delete-btn"
          onClick={handleDelete}
          disabled={deleting}
        >
          {deleting ? 'Deleting...' : 'Delete Article'}
        </button>
      </div>
    </div>
  );
}
