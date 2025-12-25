# Laravel Backend — Setup & Usage

## Quick Start

```bash
# 1. Install dependencies
composer install

# 2. Setup environment
cp .env.example .env
php artisan key:generate

# 3. Run migrations
php artisan migrate

# 4. Scrape articles
php artisan articles:scrape

# 5. Start server
php artisan serve
# Access: http://localhost:8000/api/articles
```

## Folder Structure Explained

```
app/
├── Models/
│   └── Article.php          — Data model with slug generation
├── Http/
│   ├── Controllers/
│   │   └── ArticleController.php   — REST endpoints (thin)
│   └── Requests/
│       ├── StoreArticleRequest.php  — Validation for POST
│       └── UpdateArticleRequest.php — Validation for PUT
├── Services/
│   └── ArticleScraper.php   — Web scraping logic (reusable)
└── Console/Commands/
    └── ScrapeArticlesCommand.php — Artisan command
```

## Database Schema

```sql
CREATE TABLE articles (
    id BIGINT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    slug VARCHAR(255) UNIQUE NOT NULL,
    content LONGTEXT NOT NULL,
    source_url VARCHAR(255) UNIQUE NOT NULL,
    is_updated BOOLEAN DEFAULT FALSE,
    references LONGTEXT,
    created_at TIMESTAMP,
    updated_at TIMESTAMP,
    
    INDEX (slug),
    INDEX (is_updated),
    INDEX (created_at)
);
```

**Field Rationale:**
- `slug` — SEO-friendly URLs, unique constraint prevents collisions
- `is_updated` — Boolean flag to know which articles the LLM has processed
- `references` — Stores markdown link list from LLM rewriting
- Indexes on common query columns for fast filtering

## API Endpoints

### GET /api/articles?page=1&per_page=10
```json
{
  "data": [
    {
      "id": 1,
      "title": "Article Title",
      "slug": "article-title",
      "content": "...",
      "source_url": "https://...",
      "is_updated": false,
      "references": null,
      "created_at": "2025-01-20T10:00:00Z",
      "updated_at": "2025-01-20T10:00:00Z"
    }
  ],
  "total": 5,
  "per_page": 10,
  "current_page": 1,
  "last_page": 1
}
```

### POST /api/articles
**Request:**
```json
{
  "title": "New Article",
  "slug": "new-article",  /* optional — auto-generated if missing */
  "content": "Article body text",
  "source_url": "https://example.com/article"
}
```

**Response:** 201 Created
```json
{
  "id": 6,
  "title": "New Article",
  ...
}
```

### PUT /api/articles/{id}
**Request:**
```json
{
  "content": "Updated content",
  "is_updated": true,
  "references": "1. [Title](url)\n2. [Title](url)"
}
```

**Response:** 200 OK

### DELETE /api/articles/{id}
**Response:** 204 No Content

## Scraper Service

### How It Works

1. **Fetch blog page** — GET https://beyondchats.com/blogs/
2. **Extract links** — CSS selector for article links
3. **Fetch each article** — Follow links to full articles
4. **Extract content** — Title, body, URL
5. **Skip duplicates** — Check `source_url` uniqueness
6. **Store in DB** — Create Article models

### Assumptions & Limitations

- Assumes beyondchats.com has predictable HTML structure
- Uses simple CSS selectors (not JavaScript-rendered)
- Strips HTML, returns plain text (could preserve Markdown)
- No pagination handling (starts from first page)
- Timeouts on slow pages (10 sec limit)

### Error Handling

```php
// Individual article failures don't stop the job
try {
    $articleData = $this->scrapeArticle($articleUrl);
} catch (\Exception $e) {
    \Log::warning("Failed to scrape article {$articleUrl}: " . $e->getMessage());
    // Continue to next article
}
```

## Configuration Files

### .env.example

```bash
# Key variables for scraping
DB_CONNECTION=sqlite  # or mysql
OPENAI_API_KEY=...    # For LLM worker
SERPAPI_API_KEY=...   # For search in worker
```

### config/database.php

Supports both SQLite (dev) and MySQL (prod).

**To use MySQL in .env:**
```bash
DB_CONNECTION=mysql
DB_HOST=localhost
DB_DATABASE=beyondchats
DB_USERNAME=root
DB_PASSWORD=password
```

## Running Commands

```bash
# Scrape articles
php artisan articles:scrape

# Check migrations status
php artisan migrate:status

# Rollback and re-run migrations (⚠️ deletes data)
php artisan migrate:refresh

# Create a new model + migration + controller
php artisan make:model Article -mcr
```

## Form Request Validation

Both `StoreArticleRequest` and `UpdateArticleRequest` ensure:
- `title` is present, string, max 255 chars
- `content` is present, string
- `source_url` is valid URL, unique
- `slug` is unique (if provided)
- `is_updated` is boolean

This prevents invalid data from reaching the database.

## Testing Manually

```bash
# List all articles
curl http://localhost:8000/api/articles

# Get single article
curl http://localhost:8000/api/articles/1

# Create article
curl -X POST http://localhost:8000/api/articles \
  -H "Content-Type: application/json" \
  -d '{"title":"Test","content":"Body","source_url":"https://test.com"}'

# Update article
curl -X PUT http://localhost:8000/api/articles/1 \
  -H "Content-Type: application/json" \
  -d '{"is_updated":true,"content":"Updated"}'

# Delete article
curl -X DELETE http://localhost:8000/api/articles/1
```

## Common Issues

**Issue:** `composer install` fails
- **Fix:** Ensure PHP 8.1+ is installed: `php --version`

**Issue:** `php artisan migrate` fails
- **Fix:** Check database connection in .env, ensure DB file/server is accessible

**Issue:** Scraper returns no articles
- **Fix:** beyondchats.com HTML structure may have changed; update selectors in `ArticleScraper.php`

**Issue:** 403/404 from beyondchats.com
- **Fix:** Add User-Agent header to Guzzle request (done in current code)
