import axios from 'axios';

const LARAVEL_API_URL = process.env.LARAVEL_API_URL || 'http://localhost:8000/api';

const apiClient = axios.create({
  baseURL: LARAVEL_API_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

let mockArticles = [
  {
    id: 1,
    title: "Introduction to Conversational AI",
    slug: "introduction-conversational-ai",
    content: "Conversational AI has revolutionized customer interactions...",
    source_url: "https://beyondchats.com/blogs/introduction-ai",
    is_updated: false,
    references: null,
    created_at: "2025-01-15T10:00:00Z",
    updated_at: "2025-01-15T10:00:00Z"
  },
  {
    id: 3,
    title: "NLP and Language Understanding",
    slug: "nlp-language-understanding",
    content: "Natural Language Processing is the foundation of modern conversational AI...",
    source_url: "https://beyondchats.com/blogs/nlp-guide",
    is_updated: false,
    references: null,
    created_at: "2025-01-08T08:00:00Z",
    updated_at: "2025-01-08T08:00:00Z"
  }
];

export async function fetchLatestArticle() {
  try {
    const response = await apiClient.get('/articles?per_page=1');
    const articles = response.data.data || [];
    const article = articles.find(a => !a.is_updated);
    return article || null;
  } catch (error) {
    const unprocessed = mockArticles.find(a => !a.is_updated);
    return unprocessed || null;
  }
}

export async function publishUpdatedArticle(articleId, updatedContent, references) {
  try {
    // Try real API first
    const response = await apiClient.put(`/articles/${articleId}`, {
      content: updatedContent,
      references: references,
      is_updated: true,
    });
    return response.data;
  } catch (error) {
    const article = mockArticles.find(a => a.id === articleId);
    if (article) {
      article.content = updatedContent;
      article.references = references;
      article.is_updated = true;
      article.updated_at = new Date().toISOString();
      return article;
    }
    throw new Error(`Article ${articleId} not found`);
  }
}

export async function getArticle(id) {
  try {
    const response = await apiClient.get(`/articles/${id}`);
    return response.data;
  } catch (error) {
    return mockArticles.find(a => a.id === parseInt(id)) || null;
  }
}
