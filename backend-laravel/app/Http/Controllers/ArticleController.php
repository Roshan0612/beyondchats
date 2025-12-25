<?php

namespace App\Http\Controllers;

use App\Models\Article;
use App\Http\Requests\StoreArticleRequest;
use App\Http\Requests\UpdateArticleRequest;
use Illuminate\Http\Response;

class ArticleController extends Controller
{
    /**
     * GET /api/articles
     * List all articles with pagination
     */
    public function index()
    {
        return response()->json(
            Article::orderBy('created_at', 'desc')
                ->paginate(10)
        );
    }

    /**
     * GET /api/articles/{id}
     * Retrieve a single article by ID
     */
    public function show(Article $article)
    {
        return response()->json($article);
    }

    /**
     * POST /api/articles
     * Create a new article
     */
    public function store(StoreArticleRequest $request)
    {
        $validated = $request->validated();

        // Generate slug if not provided
        if (empty($validated['slug'])) {
            $validated['slug'] = Article::generateSlug($validated['title']);
        }

        $article = Article::create($validated);

        return response()->json($article, Response::HTTP_CREATED);
    }

    /**
     * PUT /api/articles/{id}
     * Update an article
     */
    public function update(UpdateArticleRequest $request, Article $article)
    {
        $validated = $request->validated();

        // Allow slug updates but validate uniqueness
        if (isset($validated['slug']) && $validated['slug'] !== $article->slug) {
            if (Article::where('slug', $validated['slug'])->exists()) {
                return response()->json(
                    ['error' => 'Slug already exists'],
                    Response::HTTP_UNPROCESSABLE_ENTITY
                );
            }
        }

        $article->update($validated);

        return response()->json($article);
    }

    /**
     * DELETE /api/articles/{id}
     * Delete an article
     */
    public function destroy(Article $article)
    {
        $article->delete();

        return response()->json(null, Response::HTTP_NO_CONTENT);
    }
}
