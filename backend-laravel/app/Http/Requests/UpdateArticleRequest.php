<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateArticleRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $id = $this->route('article')->id;

        return [
            'title' => 'sometimes|required|string|max:255',
            'slug' => "sometimes|string|max:255|unique:articles,slug,{$id}",
            'content' => 'sometimes|required|string',
            'source_url' => "sometimes|url|unique:articles,source_url,{$id}",
            'is_updated' => 'boolean',
            'references' => 'nullable|string',
        ];
    }
}
