import axios from 'axios';
import * as cheerio from 'cheerio';

const LARAVEL_BASE = process.env.LARAVEL_API_URL || 'http://localhost:8000/api';
const SERPAPI_KEY = process.env.SERPAPI_API_KEY;

export async function searchGoogle(query) {
  if (!SERPAPI_KEY) {
    return getMockSearchResults(query);
  }

  try {
    const response = await axios.get('https://serpapi.com/search', {
      params: {
        q: query,
        api_key: SERPAPI_KEY,
        type: 'search',
        num: 10,
      },
      timeout: 10000,
    });

    const results = response.data.organic_results || [];
    
    // Filter: only articles, exclude BeyondChats
    const blogLinks = results
      .filter(r => 
        r.link && 
        !r.link.includes('beyondchats.com') &&
        (r.link.includes('/blog') || r.link.includes('/article') || r.link.includes('/post'))
      )
      .slice(0, 2)
      .map(r => ({
        title: r.title,
        url: r.link,
        snippet: r.snippet,
      }));

    return blogLinks;

  } catch (error) {
    return getMockSearchResults(query);
  }
}

function getMockSearchResults(query) {
  return [
    {
      title: `Understanding ${query} - Expert Guide`,
      url: `https://example-blog.com/article/${query.replace(/\s+/g, '-').toLowerCase()}`,
      snippet: `A comprehensive overview of ${query} and its applications...`,
    },
    {
      title: `${query} Best Practices 2025`,
      url: `https://another-blog.io/posts/${query.replace(/\s+/g, '-').toLowerCase()}`,
      snippet: `Modern approaches and best practices for ${query}...`,
    },
  ];
}

export async function scrapeExternalArticle(url) {
  try {
    const response = await axios.get(url, {
      timeout: 10000,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      },
    });

    const $ = cheerio.load(response.data);

    // Remove unwanted elements
    $('script, style, nav, footer, .nav, .navigation, .sidebar, .ads, .advertisement').remove();

    // Try common content selectors
    let content = '';
    const selectors = ['article', '.post-content', '.article-body', '.content', 'main'];

    for (const selector of selectors) {
      const extracted = $(selector).text();
      if (extracted.length > 100) {
        content = extracted;
        break;
      }
    }

    // Fallback: grab body text
    if (!content) {
      content = $('body').text();
    }

    // Clean up whitespace
    content = content
      .replace(/\s+/g, ' ')
      .trim()
      .substring(0, 2000); // Limit to first 2000 chars for LLM context

    return content;

  } catch (error) {
    console.error(`Failed to scrape ${url}:`, error.message);
    return null;
  }
}

/**
 * Format search results into a references string for LLM prompt
 */
export function formatReferences(searchResults) {
  if (!searchResults || searchResults.length === 0) {
    return '';
  }

  return searchResults
    .map((result, i) => `${i + 1}. [${result.title}](${result.url})`)
    .join('\n');
}
