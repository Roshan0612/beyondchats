import { useState } from 'react';
import ArticleList from './components/ArticleList';
import ArticleDetail from './components/ArticleDetail';
import './App.css';

export default function App() {
  const [selectedArticleId, setSelectedArticleId] = useState(null);

  if (selectedArticleId) {
    return (
      <ArticleDetail
        articleId={selectedArticleId}
        onBack={() => setSelectedArticleId(null)}
      />
    );
  }

  return (
    <div className="app">
      <header className="app-header">
        <div className="container">
          <h1>📚 BeyondChats Articles</h1>
          <p>Original & AI-Enhanced Content</p>
        </div>
      </header>

      <main className="app-main">
        <ArticleList onSelectArticle={setSelectedArticleId} />
      </main>

      <footer className="app-footer">
        <p>BeyondChats © 2025 | API: <code>http://localhost:8000/api</code></p>
      </footer>
    </div>
  );
}
