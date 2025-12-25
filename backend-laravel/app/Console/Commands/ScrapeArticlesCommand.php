<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Services\ArticleScraper;
use App\Models\Article;

/**
 * Command: php artisan articles:scrape
 * 
 * Scrapes the 5 oldest articles from beyondchats.com/blogs
 * and stores them in the database, skipping duplicates.
 */
class ScrapeArticlesCommand extends Command
{
    protected $signature = 'articles:scrape';
    protected $description = 'Scrape the 5 oldest articles from BeyondChats blogs';

    public function handle()
    {
        $this->info('Starting article scrape...');

        try {
            $scraper = new ArticleScraper();
            $articles = $scraper->scrapeOldestArticles();

            if (empty($articles)) {
                $this->warn('No articles were scraped.');
                return Command::SUCCESS;
            }

            $saved = 0;
            $skipped = 0;

            foreach ($articles as $articleData) {
                // Check if article already exists by source_url
                $exists = Article::where('source_url', $articleData['source_url'])->exists();
                
                if ($exists) {
                    $this->warn("Article already exists: {$articleData['title']}");
                    $skipped++;
                    continue;
                }

                Article::create($articleData);
                $this->info("Saved: {$articleData['title']}");
                $saved++;
            }

            $this->info("Scrape complete. Saved: {$saved}, Skipped: {$skipped}");
            return Command::SUCCESS;

        } catch (\Exception $e) {
            $this->error("Scrape failed: " . $e->getMessage());
            return Command::FAILURE;
        }
    }
}
