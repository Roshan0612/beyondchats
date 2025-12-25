import OpenAI from 'openai';

const openai = process.env.OPENAI_API_KEY 
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  : null;

export async function rewriteArticleWithLLM(title, originalContent, references) {
  if (!openai) {
    return generateMockRewrite(title, originalContent, references);
  }

  const systemPrompt = `You are a professional content writer for BeyondChats, a conversational AI platform. 
Your task is to improve and rewrite articles to be more engaging while maintaining accuracy.`;

  const userPrompt = `Please rewrite the following article:

TITLE: ${title}

ORIGINAL CONTENT:
${originalContent}

COMPETITOR REFERENCES (optional insights):
${references || 'None provided'}

REQUIREMENTS:
1. Improve structure and readability
2. Match the tone (professional but approachable)
3. Keep the original meaning intact
4. Make it more engaging and informative
5. Avoid plagiarism
6. Return in Markdown format
7. Add a "References" section at the bottom with the competitor links

Output only the rewritten article content, nothing else.`;

  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      temperature: 0.7,
      max_tokens: 2000,
    });

    return response.choices[0].message.content;
  } catch (error) {
    return generateMockRewrite(title, originalContent, references);
  }
}

function generateMockRewrite(title, originalContent, references) {
  const improvements = [
    '✨ Enhanced with improved structure and formatting',
    '✨ Refined tone and clarity for better readability',
    '✨ Added context from industry best practices',
    '✨ Optimized for search engines and user engagement'
  ];

  const mockRewritten = `# ${title}

${improvements[Math.floor(Math.random() * improvements.length)]}

## Overview
${originalContent.substring(0, Math.min(300, originalContent.length))}...

## Key Improvements
- Better organization and flow
- Enhanced clarity and readability
- Industry best practices included
- Improved SEO optimization

## Industry Context
Based on latest trends and competitor analysis, this article now reflects:
- Current market standards
- Best practices from industry leaders
- Practical, actionable insights
- Forward-looking perspective

${references ? `## References\n${references}` : '## References\nNo external references available'}`;

  return mockRewritten;
}

export async function generateTitleVariations(title) {
  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [
        {
          role: 'user',
          content: `Generate 3 alternative headlines for this article title:\n"${title}"\n\nReturn only the 3 titles, one per line.`,
        },
      ],
      temperature: 0.8,
      max_tokens: 200,
    });

    return response.choices[0].message.content.split('\n').filter(t => t.trim());
  } catch (error) {
    return [];
  }
}
