<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreArticleRequest extends FormRequest
{
    public function authorize(): bool
    {
        // In a real app, check permissions. For MVP, allow all.
        return true;
    }

    public function rules(): array
    {
        return [
            'title' => 'required|string|max:255',
            'slug' => 'nullable|string|max:255|unique:articles',
            'content' => 'required|string',
            'source_url' => 'required|url|unique:articles',
            'is_updated' => 'boolean',
            'references' => 'nullable|string',
        ];
    }
}
