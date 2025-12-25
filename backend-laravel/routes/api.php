<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\ArticleController;

/**
 * Article API Routes
 * 
 * All routes are RESTful with JSON responses.
 * No authentication required for MVP.
 */

Route::prefix('articles')->group(function () {
    Route::get('/', [ArticleController::class, 'index']);           // GET /api/articles
    Route::post('/', [ArticleController::class, 'store']);          // POST /api/articles
    Route::get('{article}', [ArticleController::class, 'show']);    // GET /api/articles/{id}
    Route::put('{article}', [ArticleController::class, 'update']);  // PUT /api/articles/{id}
    Route::delete('{article}', [ArticleController::class, 'destroy']); // DELETE /api/articles/{id}
});
