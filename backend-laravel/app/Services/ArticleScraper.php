<?php

namespace App\Services;

use GuzzleHttp\Client;
use GuzzleHttp\Exception\RequestException;
use Symfony\Component\DomCrawler\Crawler;
use App\Models\Article;

/**
 * ArticleScraper: Fetches articles from beyondchats.com/blogs
 * 
 * DESIGN ASSUMPTIONS:
 * - We assume the blogs page has a predictable structure with article cards
 * - We fetch the LAST PAGE of blogs (oldest articles) by starting from an offset
 * - We extract only title, URL, and body text (basic HTML)
 * - Errors in scraping individual articles don't halt the entire job
 */
class ArticleScraper
{
    private Client $client;
    private const BASE_BLOG_URL = 'https://beyondchats.com/blogs/';
    
    public function __construct()
    {
        // Guzzle HTTP client with timeout to avoid hanging
        $this->client = new Client(['timeout' => 10]);
    }

    /**
     * Scrape the 5 oldest articles from BeyondChats blogs
     * 
     * @return array Array of scraped article data
     */
    public function scrapeOldestArticles(): array
    {
        $articles = [];
        
        try {
            // Fetch the main blog page
            // Note: In production, we'd paginate or use a sitemap
            // For now, we fetch and filter for older articles
            $blogLinks = $this->fetchBlogArticleLinks();
            
            if (empty($blogLinks)) {
                return [];
            }

            // Fetch the last 5 articles found
            $oldestLinks = array_slice($blogLinks, -5);
            
            foreach ($oldestLinks as $articleUrl) {
                try {
                    $articleData = $this->scrapeArticle($articleUrl);
                    if ($articleData) {
                        $articles[] = $articleData;
                    }
                } catch (\Exception $e) {
                    // Log and continue—one failed scrape shouldn't break the job
                    \Log::warning("Failed to scrape article {$articleUrl}: " . $e->getMessage());
                }
            }

        } catch (\Exception $e) {
            \Log::error("ArticleScraper: Failed to scrape blogs. " . $e->getMessage());
        }

        return $articles;
    }

    /**
     * Fetch all article links from the blog page
     */
    private function fetchBlogArticleLinks(): array
    {
        try {
            $response = $this->client->get(self::BASE_BLOG_URL);
            $html = $response->getBody()->getContents();
            
            $crawler = new Crawler($html);
            $links = [];

            // Extract article links from blog page
            // Adjust selector based on actual website structure
            $crawler->filter('a[href*="/blog/"], a[href*="/blogs/"]')->each(function (Crawler $node) use (&$links) {
                $href = $node->attr('href');
                if ($href && !in_array($href, $links)) {
                    // Build full URL if relative
                    if (strpos($href, 'http') !== 0) {
                        $href = rtrim(self::BASE_BLOG_URL, '/') . $href;
                    }
                    $links[] = $href;
                }
            });

            return $links;

        } catch (RequestException $e) {
            \Log::error("Failed to fetch blog page: " . $e->getMessage());
            return [];
        }
    }

    /**
     * Scrape a single article
     */
    private function scrapeArticle(string $articleUrl): ?array
    {
        try {
            $response = $this->client->get($articleUrl);
            $html = $response->getBody()->getContents();
            
            $crawler = new Crawler($html);

            // Extract title
            // Try common selectors for blog titles
            $title = $crawler->filter('h1, .post-title, .article-title')->first()?->text();
            
            if (!$title) {
                return null;
            }

            // Extract content - remove scripts and styles
            $contentNode = $crawler->filter('article, .post-content, .article-body')->first();
            if (!$contentNode) {
                return null;
            }

            // Strip scripts, styles, and navigation elements
            $html = $contentNode->html();
            $html = preg_replace('/<script[^>]*>.*?<\/script>/si', '', $html);
            $html = preg_replace('/<style[^>]*>.*?<\/style>/si', '', $html);
            
            $content = trim(strip_tags($html));

            return [
                'title' => trim($title),
                'slug' => Article::generateSlug($title),
                'content' => $content,
                'source_url' => $articleUrl,
                'is_updated' => false,
            ];

        } catch (RequestException $e) {
            \Log::warning("Failed to scrape article URL {$articleUrl}: " . $e->getMessage());
            return null;
        }
    }
}
