import { useEffect, useState } from 'react';
import { fetchArticles } from '../api';
import './ArticleList.css';

export default function ArticleList({ onSelectArticle }) {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);

  useEffect(() => {
    setLoading(true);
    fetchArticles(page, 10)
      .then(data => {
        setArticles(data.data || []);
        setError(null);
      })
      .catch(err => {
        setError('Failed to load articles: ' + err.message);
      })
      .finally(() => setLoading(false));
  }, [page]);

  if (error) {
    return <div className="error">{error}</div>;
  }

  if (loading) {
    return <div className="loading">Loading articles...</div>;
  }

  if (articles.length === 0) {
    return (
      <div className="empty-state">
        <h2>No articles yet</h2>
        <p>Run the scraper to populate articles</p>
      </div>
    );
  }

  return (
    <div className="article-list">
      <div className="articles-grid">
        {articles.map(article => (
          <div
            key={article.id}
            className="article-card"
            onClick={() => onSelectArticle(article.id)}
          >
            <div className="article-header">
              <h3>{article.title}</h3>
              {article.is_updated && (
                <span className="badge badge-updated">Updated</span>
              )}
              {!article.is_updated && (
                <span className="badge badge-original">Original</span>
              )}
            </div>

            <p className="article-excerpt">
              {article.content.substring(0, 150)}...
            </p>

            <div className="article-meta">
              <small>{new Date(article.created_at).toLocaleDateString()}</small>
            </div>
          </div>
        ))}
      </div>

      <div className="pagination">
        <button 
          onClick={() => setPage(p => Math.max(1, p - 1))}
          disabled={page === 1}
        >
          ← Previous
        </button>
        <span>Page {page}</span>
        <button 
          onClick={() => setPage(p => p + 1)}
          disabled={articles.length < 10}
        >
          Next →
        </button>
      </div>
    </div>
  );
}
