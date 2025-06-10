import OpenAI from "openai";

// the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY_ENV_VAR || "your-api-key-here" 
});

export interface ContentGenerationRequest {
  platform: string;
  topic?: string;
  productName?: string;
  targetAudience?: string;
  tone?: 'professional' | 'casual' | 'enthusiastic' | 'informative';
  includeHashtags?: boolean;
  includeCallToAction?: boolean;
}

export interface GeneratedContent {
  content: string;
  hashtags?: string[];
  platform: string;
  estimatedEngagement: number;
}

export async function generateSocialMediaContent(request: ContentGenerationRequest): Promise<GeneratedContent[]> {
  try {
    const prompt = `Generate engaging social media content for ${request.platform}. 
    
    Requirements:
    - Topic: ${request.topic || 'affiliate marketing'}
    - Product: ${request.productName || 'digital products'}
    - Target audience: ${request.targetAudience || 'entrepreneurs and marketers'}
    - Tone: ${request.tone || 'professional'}
    - Include hashtags: ${request.includeHashtags !== false}
    - Include call to action: ${request.includeCallToAction !== false}
    
    Generate 3 different variations of posts that would perform well on ${request.platform}.
    Each post should be optimized for engagement and conversions.
    
    Respond with JSON in this format:
    {
      "posts": [
        {
          "content": "post content here",
          "hashtags": ["hashtag1", "hashtag2"],
          "platform": "${request.platform}",
          "estimatedEngagement": 85
        }
      ]
    }`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "You are a social media marketing expert who creates high-converting content for affiliate marketers. Focus on engagement, authenticity, and driving action."
        },
        {
          role: "user",
          content: prompt,
        },
      ],
      response_format: { type: "json_object" },
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");
    return result.posts || [];
  } catch (error) {
    console.error("Failed to generate content:", error);
    throw new Error("Failed to generate social media content");
  }
}

export async function optimizeContentForPlatform(content: string, platform: string): Promise<string> {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: `You are a social media optimization expert. Optimize content specifically for ${platform} by adjusting length, tone, hashtags, and formatting for maximum engagement.`
        },
        {
          role: "user",
          content: `Optimize this content for ${platform}: "${content}"`
        },
      ],
    });

    return response.choices[0].message.content || content;
  } catch (error) {
    console.error("Failed to optimize content:", error);
    return content;
  }
}

export async function generateHashtags(content: string, platform: string, count: number = 10): Promise<string[]> {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: `Generate relevant, trending hashtags for ${platform} that would maximize reach and engagement. Respond with JSON format: {"hashtags": ["tag1", "tag2"]}`
        },
        {
          role: "user",
          content: `Generate ${count} hashtags for this content: "${content}"`
        },
      ],
      response_format: { type: "json_object" },
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");
    return result.hashtags || [];
  } catch (error) {
    console.error("Failed to generate hashtags:", error);
    return [];
  }
}

export async function analyzeContentPerformance(content: string, platform: string): Promise<{
  engagementScore: number;
  improvements: string[];
  optimalPostingTime: string;
}> {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: `Analyze social media content for potential performance on ${platform}. Provide an engagement score (1-100), improvement suggestions, and optimal posting time. Respond in JSON format.`
        },
        {
          role: "user",
          content: `Analyze this ${platform} content: "${content}"
          
          Respond with JSON:
          {
            "engagementScore": 85,
            "improvements": ["suggestion1", "suggestion2"],
            "optimalPostingTime": "2:00 PM EST"
          }`
        },
      ],
      response_format: { type: "json_object" },
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");
    return {
      engagementScore: result.engagementScore || 50,
      improvements: result.improvements || [],
      optimalPostingTime: result.optimalPostingTime || "2:00 PM"
    };
  } catch (error) {
    console.error("Failed to analyze content:", error);
    return {
      engagementScore: 50,
      improvements: ["Unable to analyze content"],
      optimalPostingTime: "2:00 PM"
    };
  }
}
