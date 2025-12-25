# Quick Reference: Command Cheat Sheet

## Terminal 1: Laravel Backend

```bash
cd backend-laravel
composer install
php artisan migrate
php artisan articles:scrape
php artisan serve
# Runs on http://localhost:8000
```

## Terminal 2: React Frontend

```bash
cd frontend-react
npm install
npm run dev
# Runs on http://localhost:5173
```

## Terminal 3: Node.js LLM Worker

```bash
cd node-llm-worker
npm install
# Edit .env with OPENAI_API_KEY
npm start
# Processes articles every 30 seconds
```

---

## Testing the Full Flow

**1. Check initial data:**
```bash
curl http://localhost:8000/api/articles
```

**2. View in browser:**
Open http://localhost:5173

**3. Watch worker process articles:**
- Terminal 3 should show pipeline steps
- Articles get `is_updated: true`
- Frontend shows "Updated" badge

---

## API Calls for Testing

```bash
# List articles
curl http://localhost:8000/api/articles

# Get single article
curl http://localhost:8000/api/articles/1

# Create article
curl -X POST http://localhost:8000/api/articles \
  -H "Content-Type: application/json" \
  -d '{"title":"My Title","content":"Body","source_url":"https://example.com"}'

# Update article
curl -X PUT http://localhost:8000/api/articles/1 \
  -H "Content-Type: application/json" \
  -d '{"is_updated":true,"content":"Updated content"}'

# Delete article
curl -X DELETE http://localhost:8000/api/articles/1
```

---

## File Locations

```
Backend code:       backend-laravel/app/
Frontend code:      frontend-react/src/
Worker code:        node-llm-worker/src/
Main README:        README.md
Backend setup:      backend-laravel/SETUP.md
Worker setup:       node-llm-worker/SETUP.md
```

---

## Environment Files

```
Backend:   backend-laravel/.env
Worker:    node-llm-worker/.env
Frontend:  frontend-react/.env (not needed, uses proxy)
```

Key vars:
- `OPENAI_API_KEY` — Required for worker
- `SERPAPI_API_KEY` — Optional (uses mock if missing)
- `LARAVEL_API_URL` — Backend endpoint (default: http://localhost:8000/api)

---

## Stopping Services

```bash
# Laravel
Ctrl+C in Terminal 1

# React
Ctrl+C in Terminal 2

# Worker
Ctrl+C in Terminal 3
```

---

## Troubleshooting

| Issue | Solution |
|-------|----------|
| Composer not found | Install PHP 8.1+ with Composer |
| npm not found | Install Node.js 18+ |
| Port 8000 in use | Change in `php artisan serve --port=8001` |
| Port 5173 in use | Vite will use next available port |
| Laravel migration fails | Check .env DB config, ensure DB exists |
| Worker doesn't process | Ensure Laravel is running, check OPENAI_API_KEY |
| React shows "Failed to load" | Check Laravel is serving on :8000 |

---

## Next Steps (Production)

- [ ] Add tests (PHPUnit, Jest)
- [ ] Setup CI/CD (GitHub Actions)
- [ ] Deploy to cloud (Heroku, AWS, DigitalOcean)
- [ ] Add authentication
- [ ] Setup monitoring (Sentry, DataDog)
- [ ] Add caching (Redis)
- [ ] Database backups
- [ ] CDN for static assets
- [ ] Rate limiting on API
