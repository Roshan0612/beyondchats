import { fetchLatestArticle, publishUpdatedArticle } from './services/articleService.js';
import { searchGoogle, scrapeExternalArticle, formatReferences } from './services/searchService.js';
import { rewriteArticleWithLLM } from './services/llmService.js';

async function step1_fetchLatestArticle() {
  console.log('\n[1/6] Fetching latest article...');
  const article = await fetchLatestArticle();
  
  if (!article) {
    console.log('✓ No unprocessed articles found.');
    return null;
  }
  
  console.log(`✓ Found article: "${article.title}" (ID: ${article.id})`);
  return article;
}

async function step2_searchGoogle(articleTitle) {
  console.log('\n[2/6] Searching for competitor articles...');
  
  const searchResults = await searchGoogle(articleTitle);
  
  console.log(`✓ Found ${searchResults.length} relevant articles`);
  return searchResults;
}

async function step3_scrapeExternalArticles(searchResults) {
  console.log('\n[3/6] Scraping external content...');
  
  const scrapedContent = [];
  
  for (const result of searchResults) {
    console.log(`  Scraping: ${result.title}`);
    const content = await scrapeExternalArticle(result.url);
    
    if (content) {
      scrapedContent.push({
        title: result.title,
        url: result.url,
        snippet: result.snippet,
        content: content,
      });
      console.log(`  ✓ Scraped ${content.length} characters`);
    } else {
      console.log(`  ✗ Scraping failed`);
    }
  }
  
  console.log(`✓ Successfully scraped ${scrapedContent.length} articles`);
  return scrapedContent;
}

async function step4_rewriteWithLLM(article, scrapedContent, searchResults) {
  console.log('\n[4/6] Calling LLM for content rewrite...');
  
  // Build references string
  const referencesString = formatReferences(searchResults);
  
  // Get additional context from scraped content
  const contextSummary = scrapedContent
    .map(c => `From "${c.title}": ${c.snippet}`)
    .join('\n\n');
  
  const rewrittenContent = await rewriteArticleWithLLM(
    article.title,
    article.content,
    contextSummary
  );
  
  console.log(`✓ Content rewritten (${rewrittenContent.length} characters)`);
  return { rewrittenContent, referencesString };
}

async function step5_publishUpdatedArticle(article, rewrittenContent, referencesString) {
  console.log('\n[5/6] Publishing to Laravel API...');
  
  const updated = await publishUpdatedArticle(
    article.id,
    rewrittenContent,
    referencesString
  );
  
  console.log(`✓ Article updated (ID: ${updated.id}, is_updated: ${updated.is_updated})`);
  return updated;
}

function step6_logSummary(article, updatedArticle) {
  console.log('\n[6/6] Pipeline complete!');
  console.log(`✓ Article: "${article.title}"`);
  console.log(`✓ Status: Original → Updated`);
  console.log(`✓ Updated at: ${updatedArticle.updated_at}`);
}

export async function runPipeline() {
  try {
    const article = await step1_fetchLatestArticle();
    if (!article) return;

    const searchResults = await step2_searchGoogle(article.title);
    if (searchResults.length === 0) {
      console.warn('⚠ No search results found. Skipping update.');
      return;
    }

    const scrapedContent = await step3_scrapeExternalArticles(searchResults);

    const { rewrittenContent, referencesString } = await step4_rewriteWithLLM(
      article,
      scrapedContent,
      searchResults
    );

    const updatedArticle = await step5_publishUpdatedArticle(
      article,
      rewrittenContent,
      referencesString
    );

    step6_logSummary(article, updatedArticle);

  } catch (error) {
    console.error('\n✗ Pipeline failed:', error.message);
    console.error('Stack:', error.stack);
    process.exit(1);
  }
}
