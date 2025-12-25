# Node.js LLM Worker — Setup & Architecture

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Setup environment
cp .env.example .env

# 3. Add API keys to .env
# OPENAI_API_KEY=sk-proj-...
# SERPAPI_API_KEY=... (optional)
# LARAVEL_API_URL=http://localhost:8000/api

# 4. Start worker
npm start
# Processes one article every 30 seconds
```

## Architecture

The worker is a **6-step pipeline** that runs in a loop:

```
┌─────────────────────────────┐
│ 1. Fetch latest article     │  GET /api/articles (first unprocessed)
└────────────┬────────────────┘
             │
┌────────────▼────────────────┐
│ 2. Google Search            │  SerpAPI + filtering
└────────────┬────────────────┘
             │
┌────────────▼────────────────┐
│ 3. Scrape competitor links  │  Cheerio + axios
└────────────┬────────────────┘
             │
┌────────────▼────────────────┐
│ 4. Call LLM to rewrite      │  OpenAI GPT-3.5-turbo
└────────────┬────────────────┘
             │
┌────────────▼────────────────┐
│ 5. Publish back to Laravel  │  PUT /api/articles/{id}
└────────────┬────────────────┘
             │
┌────────────▼────────────────┐
│ 6. Log summary              │  Console output
└─────────────────────────────┘
```

Each step is a separate, testable function in `pipeline.js`.

## File Structure

```
src/
├── index.js                 — Entry point, runs pipeline on 30-sec loop
├── pipeline.js              — Orchestrates 6 steps
└── services/
    ├── articleService.js    — Axios wrapper for Laravel API
    ├── searchService.js     — Google Search + web scraping
    └── llmService.js        — OpenAI API integration
```

## How Each Service Works

### articleService.js

```javascript
// Fetch latest unprocessed article
const article = await fetchLatestArticle();
// Returns: { id, title, content, is_updated, ... }

// Update article with rewritten content
await publishUpdatedArticle(articleId, newContent, references);
// Calls: PUT /api/articles/1 with { content, is_updated: true, references }
```

### searchService.js

```javascript
// Search for competitor articles
const results = await searchGoogle('AI and Chatbots');
// Returns: [{ title, url, snippet }, ...]

// Scrape external article
const text = await scrapeExternalArticle('https://example.com/article');
// Returns: Plain text, max 2000 chars
```

**Note:** If `SERPAPI_API_KEY` not set, returns **mock data** for testing.

### llmService.js

```javascript
// Rewrite article with LLM context
const rewritten = await rewriteArticleWithLLM(
  'Article Title',
  'Original content...',
  '1. [Ref](url)\n2. [Ref](url)'
);
// Returns: Markdown-formatted rewritten content
```

**Prompt Engineering Details:**
- Asks LLM to improve structure while keeping meaning
- Requests Markdown format
- Asks for references section at bottom
- Uses gpt-3.5-turbo (not GPT-4, to save costs)
- Temperature: 0.7 (creative but consistent)

## Environment Variables

```bash
# REQUIRED
OPENAI_API_KEY=sk-proj-your-key

# OPTIONAL (falls back to mock data)
SERPAPI_API_KEY=your-serpapi-key

# Defaults (can override)
LARAVEL_API_URL=http://localhost:8000/api
PIPELINE_INTERVAL_MS=30000  # 30 seconds
```

## Running the Worker

```bash
# Development (logs every step)
npm start

# Or with custom interval (every 60 seconds)
PIPELINE_INTERVAL_MS=60000 npm start
```

**Output Example:**
```
🚀 BeyondChats LLM Worker started
   Running pipeline every 30 seconds
   Press Ctrl+C to stop

[1/6] Fetching latest article...
✓ Found article: "Introduction to AI" (ID: 1)

[2/6] Searching for competitor articles...
✓ Found 2 relevant articles

[3/6] Scraping external content...
  Scraping: Understanding AI - Expert Guide
  ✓ Scraped 1250 characters
  Scraping: AI Best Practices 2025
  ✓ Scraped 980 characters
✓ Successfully scraped 2 articles

[4/6] Calling LLM for content rewrite...
✓ Content rewritten (1850 characters)

[5/6] Publishing to Laravel API...
✓ Article updated (ID: 1, is_updated: true)

[6/6] Pipeline complete!
✓ Article: "Introduction to AI"
✓ Status: Original → Updated
✓ Updated at: 2025-01-20T10:45:32Z
```

## Error Handling

The worker gracefully handles failures:

```javascript
try {
  await runPipeline();
} catch (error) {
  console.error('Pipeline failed:', error.message);
  // Continues on next interval, doesn't crash
}
```

**Scenarios:**
- **No articles to process:** Logs "No unprocessed articles found"
- **Search fails:** Falls back to mock data
- **Scraping fails:** Skips that competitor, uses others
- **LLM API down:** Error logged, pipeline retries next cycle
- **Laravel API down:** Error caught, worker keeps running

## Rate Limits & Costs

### API Costs
- **OpenAI:** ~$0.001 per article (GPT-3.5-turbo)
  - 5 articles = $0.005/month (negligible)
- **SerpAPI:** Free tier = 100/month
  - At 1 article per 30 sec = 2,880/month (over limit)
  - **Solution:** Only search on demand or increase interval

### Rate Limiting Strategy
- Worker runs every 30 sec = 2 queries/min
- At this rate, SerpAPI free tier (~100/month) is exhausted in ~50 min
- **Options:**
  1. Use paid SerpAPI plan ($10+/month)
  2. Increase interval to 60+ seconds
  3. Use Google Custom Search API (better for long-term)
  4. Cache search results (don't re-search same topic)

## Deployment Considerations

### Local Development
- Works fine as-is with `npm start`
- Perfect for testing, iteration

### Production
- **Option 1: Scheduled Task** (recommended for MVP scale)
  ```bash
  # Run via cron every 30 min (not every 30 sec)
  */30 * * * * cd /app/node-llm-worker && npm start
  ```
  
- **Option 2: Background Service** (if processing 24/7)
  ```bash
  # Use PM2 for process management
  npm install -g pm2
  pm2 start src/index.js --name "beyondchats-worker"
  ```
  
- **Option 3: Serverless Function** (AWS Lambda, Google Cloud)
  - Deploy to CloudScheduler (runs every 30 min)
  - Shorter timeout (10 min max)
  - Cheaper if articles < 100/day

## Testing Manually

```bash
# Check if Laravel is running
curl http://localhost:8000/api/articles

# Check if worker picks up articles
npm start
# Watch console output, should see step-by-step progress

# Check if article was updated
curl http://localhost:8000/api/articles/1 | grep is_updated
# Should return: "is_updated": true
```

## Debugging

**To see what's being sent to LLM:**
```javascript
// Add before calling LLM in pipeline.js
console.log('LLM Input:', {
  title: article.title,
  contentLength: article.content.length,
  competitorSnippets: scrapedContent.length
});
```

**To see what LLM returns:**
```javascript
// In llmService.js, after getting response
console.log('LLM Output (first 500 chars):', rewrittenContent.substring(0, 500));
```

**To skip steps for faster debugging:**
```javascript
// In pipeline.js, hardcode step results
// Example: skip search, use mock competitors
const searchResults = [
  { title: 'Mock Article', url: 'https://...' }
];
```

## Common Issues

**Issue:** Worker runs but doesn't process articles
- **Fix:** Check if articles exist: `curl http://localhost:8000/api/articles`
- **Fix:** Ensure Laravel server is running

**Issue:** `Cannot find module 'openai'`
- **Fix:** Run `npm install` again, check node_modules exists

**Issue:** LLM returns empty content
- **Fix:** Check OPENAI_API_KEY is valid, OpenAI account has credits

**Issue:** SerpAPI returns 403
- **Fix:** Verify SERPAPI_API_KEY is correct, or remove it to use mock data

**Issue:** Worker processes same article repeatedly
- **Fix:** Check that Laravel is updating `is_updated` to true; verify PUT request is working

## Extending the Worker

### To add email notifications:
```javascript
// In pipeline.js step 6
if (updatedArticle.is_updated) {
  await sendEmailNotification(updatedArticle);
}
```

### To add content quality scoring:
```javascript
const quality = await scoreRewrittenContent(rewrittenContent);
if (quality < 0.7) {
  console.warn('Low quality rewrite, skipping publish');
  return;
}
```

### To add batching (process multiple articles):
```javascript
// Instead of processing 1 article per interval
const articles = await fetchLatestArticles(5); // Get 5
for (const article of articles) {
  await processSingleArticle(article);
  await sleep(5000); // Delay between API calls
}
```
