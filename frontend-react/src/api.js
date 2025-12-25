const MOCK_ARTICLES = [
  {
    id: 1,
    title: "Introduction to Conversational AI",
    slug: "introduction-conversational-ai",
    content: "Conversational AI has revolutionized how businesses interact with customers. From chatbots to virtual assistants, these technologies enable natural, human-like interactions at scale. This article explores the fundamentals of conversational AI, including natural language processing, machine learning, and practical applications across industries.\n\nKey topics covered:\n1. Understanding NLP and machine learning\n2. Building effective chatbot strategies\n3. Integration with existing systems\n4. Measuring success metrics",
    source_url: "https://beyondchats.com/blogs/introduction-ai",
    is_updated: false,
    references: null,
    created_at: "2025-01-15T10:00:00Z",
    updated_at: "2025-01-15T10:00:00Z"
  },
  {
    id: 2,
    title: "Customer Service Excellence with AI",
    slug: "customer-service-excellence-ai",
    content: "Modern customer service requires a blend of AI automation and human touch. This comprehensive guide covers how to implement AI-powered customer service while maintaining personal connections. Learn best practices for training teams, selecting the right tools, and measuring customer satisfaction.\n\nDiscover:\n• Cost reduction through automation\n• 24/7 availability with multilingual support\n• Personalized customer experiences\n• Integration with existing CRM systems",
    source_url: "https://beyondchats.com/blogs/customer-service-ai",
    is_updated: true,
    references: "1. [AI in Customer Service Trends](https://example.com/ai-trends)\n2. [Best Practices for Chatbot Implementation](https://example.com/chatbot-guide)",
    created_at: "2025-01-10T09:30:00Z",
    updated_at: "2025-01-22T14:15:00Z"
  },
  {
    id: 3,
    title: "NLP and Language Understanding",
    slug: "nlp-language-understanding",
    content: "Natural Language Processing is the foundation of modern conversational AI. This deep dive explores how machines understand and generate human language. Learn about tokenization, entity recognition, sentiment analysis, and more.\n\nCover topics:\n- Tokenization and preprocessing\n- Word embeddings and semantic understanding\n- Named entity recognition\n- Sentiment analysis techniques",
    source_url: "https://beyondchats.com/blogs/nlp-guide",
    is_updated: false,
    references: null,
    created_at: "2025-01-08T08:00:00Z",
    updated_at: "2025-01-08T08:00:00Z"
  },
  {
    id: 4,
    title: "Scaling Chatbot Infrastructure",
    slug: "scaling-chatbot-infrastructure",
    content: "As your chatbot grows, scalability becomes critical. This article covers infrastructure decisions, cloud deployment, load balancing, and monitoring strategies for production-grade conversational AI systems.\n\nTopics include:\n• Choosing between on-premise and cloud solutions\n• Database optimization for high-volume conversations\n• Real-time monitoring and alerting\n• Disaster recovery and backup strategies",
    source_url: "https://beyondchats.com/blogs/scaling-chatbots",
    is_updated: true,
    references: "1. [Cloud Architecture Patterns](https://example.com/cloud-patterns)\n2. [Database Performance Tuning](https://example.com/db-tuning)",
    created_at: "2025-01-05T11:20:00Z",
    updated_at: "2025-01-21T16:45:00Z"
  },
  {
    id: 5,
    title: "Ethics in AI and Chatbots",
    slug: "ethics-ai-chatbots",
    content: "As AI becomes more prevalent, ethical considerations are paramount. This article discusses responsible AI development, bias mitigation, privacy protection, and transparency in conversational AI systems.\n\nExplore:\n- Identifying and eliminating bias\n- Privacy-first AI development\n- Transparent AI decision-making\n- Responsible scaling practices",
    source_url: "https://beyondchats.com/blogs/ethics-ai",
    is_updated: false,
    references: null,
    created_at: "2025-01-01T07:00:00Z",
    updated_at: "2025-01-01T07:00:00Z"
  }
];

export const fetchArticles = (page = 1, perPage = 10) => {
  const start = (page - 1) * perPage;
  const end = start + perPage;
  const paginatedArticles = MOCK_ARTICLES.slice(start, end);
  
  return Promise.resolve({
    data: paginatedArticles,
    total: MOCK_ARTICLES.length,
    per_page: perPage,
    current_page: page,
    last_page: Math.ceil(MOCK_ARTICLES.length / perPage)
  });
};

export const fetchArticle = (id) => {
  const article = MOCK_ARTICLES.find(a => a.id === parseInt(id));
  return Promise.resolve(article || null);
};

export const deleteArticle = (id) => {
  return apiClient.delete(`/articles/${id}`);
};
