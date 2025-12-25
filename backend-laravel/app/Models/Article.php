<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class Article extends Model
{
    use HasFactory;

    protected $fillable = [
        'title',
        'slug',
        'content',
        'source_url',
        'is_updated',
        'references',
    ];

    protected $casts = [
        'is_updated' => 'boolean',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    /**
     * Generate URL slug from title
     */
    public static function generateSlug(string $title): string
    {
        return strtolower(
            preg_replace(
                '/[^a-z0-9]+/i',
                '-',
                trim($title)
            )
        );
    }
}
