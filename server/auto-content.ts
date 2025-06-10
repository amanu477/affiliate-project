import OpenAI from "openai";
import { storage } from "./storage";
import { InsertSocialPost, InsertActivity } from "@shared/schema";
import { discoverProfitableProducts, generateAffiliateContent } from "./affiliate-discovery";
import { getTemplatesForNiche, generateContentFromTemplate } from "./templates";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export interface ContentPlan {
  niche: string;
  platforms: string[];
  postsPerDay: number;
  contentTypes: string[];
}

export async function generateDailyContent(userId: number, plan: ContentPlan): Promise<void> {
  try {
    // Get user's existing affiliate links
    const affiliateLinks = await storage.getAffiliateLinks(userId);
    
    // If no links exist, auto-discover some
    if (affiliateLinks.length === 0) {
      const products = await discoverProfitableProducts(plan.niche, 0);
      
      // Create affiliate links for top 3 products
      for (const product of products.slice(0, 3)) {
        await storage.createAffiliateLink({
          userId,
          name: product.name,
          url: `https://affiliate-${product.affiliateProgram.toLowerCase()}.com/${product.name.replace(/\s+/g, '-')}`,
          description: product.reasoning,
          category: product.category,
          clicks: 0,
          conversions: 0,
          revenue: 0
        });
      }
    }

    // Generate content for each platform
    for (const platform of plan.platforms) {
      for (let i = 0; i < plan.postsPerDay; i++) {
        await createScheduledPost(userId, platform, plan.niche);
        // Add delay to avoid rate limits
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
    }

    // Log activity
    await storage.createActivity({
      userId,
      type: "content_generated",
      title: `Generated ${plan.platforms.length * plan.postsPerDay} posts`,
      amount: null,
      entityId: null
    });

  } catch (error) {
    console.error("Error generating daily content:", error);
  }
}

async function createScheduledPost(userId: number, platform: string, niche: string): Promise<void> {
  try {
    // Use templates first to avoid API quota issues
    const templates = getTemplatesForNiche(niche, platform);
    
    if (templates.length > 0) {
      const randomTemplate = templates[Math.floor(Math.random() * templates.length)];
      const generatedContent = generateContentFromTemplate(randomTemplate);
      
      const scheduledTime = getOptimalPostTime(platform);
      
      await storage.createSocialPost({
        userId,
        content: generatedContent.content,
        platform,
        status: "scheduled",
        scheduledAt: scheduledTime,
        affiliateLinkId: null,
        engagement: 0
      });
      
      return;
    }

    // Fallback to AI if no templates available for this niche
    const contentTypes = [
      "product_review",
      "comparison", 
      "tips_and_tricks",
      "problem_solution",
      "educational"
    ];

    const randomType = contentTypes[Math.floor(Math.random() * contentTypes.length)];
    
    const prompt = `Create engaging ${platform} content for the ${niche} niche.

Content type: ${randomType}
Requirements:
- Authentic and valuable
- Naturally include affiliate opportunities
- Platform-optimized for ${platform}
- Include compelling hook
- Add clear call-to-action
- Use trending hashtags

Provide:
1. Main content text
2. Hashtags (10-15)
3. Best posting time
4. Engagement strategy

Respond in JSON format.`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "You are an expert social media manager specializing in affiliate marketing. Create authentic, high-converting content."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      response_format: { type: "json_object" },
      temperature: 0.8
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");
    
    const scheduledTime = getOptimalPostTime(platform);
    
    await storage.createSocialPost({
      userId,
      content: result.content || "",
      platform,
      status: "scheduled",
      scheduledAt: scheduledTime,
      affiliateLinkId: null,
      engagement: 0
    });

  } catch (error) {
    console.error("Error creating scheduled post:", error);
  }
}

function getOptimalPostTime(platform: string): Date {
  const now = new Date();
  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);
  
  // Platform-specific optimal posting times
  const optimalHours: { [key: string]: number[] } = {
    instagram: [11, 13, 17, 19],
    tiktok: [9, 12, 19, 21],
    twitter: [8, 12, 17, 19],
    facebook: [9, 13, 15],
    youtube: [14, 17, 20],
    linkedin: [8, 12, 17]
  };

  const hours = optimalHours[platform.toLowerCase()] || [12, 15, 18];
  const randomHour = hours[Math.floor(Math.random() * hours.length)];
  
  tomorrow.setHours(randomHour, Math.floor(Math.random() * 60), 0, 0);
  return tomorrow;
}

export async function autoOptimizeContent(userId: number): Promise<void> {
  try {
    const posts = await storage.getSocialPosts(userId);
    
    // Analyze performance patterns
    const performanceData = posts.map(post => ({
      platform: post.platform,
      engagement: post.engagement || 0,
      content: post.content,
      hasAffiliate: post.affiliateLinkId !== null
    }));

    // Find best performing patterns
    const topPosts = performanceData
      .filter(p => p.engagement > 0)
      .sort((a, b) => b.engagement - a.engagement)
      .slice(0, 5);

    if (topPosts.length > 0) {
      const avgEngagement = topPosts.reduce((sum, p) => sum + p.engagement, 0) / topPosts.length;
      
      await storage.createActivity({
        userId,
        type: "performance_insight",
        title: `Top content averages ${avgEngagement.toFixed(1)} engagement`,
        amount: `${topPosts[0].platform} performs best`,
        entityId: null
      });
    }

    // Suggest content improvements
    await generateContentSuggestions(userId, performanceData);

  } catch (error) {
    console.error("Error optimizing content:", error);
  }
}

async function generateContentSuggestions(userId: number, data: any[]): Promise<void> {
  const prompt = `Analyze this social media performance data and provide 3 specific improvement suggestions:

${JSON.stringify(data, null, 2)}

Focus on:
- Content patterns that work
- Platform-specific optimizations  
- Affiliate integration improvements
- Engagement boosting tactics

Provide actionable insights in JSON format.`;

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system", 
          content: "You are a social media analytics expert. Provide specific, actionable recommendations."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      response_format: { type: "json_object" }
    });

    const suggestions = JSON.parse(response.choices[0].message.content || "{}");
    
    // Create activity for each suggestion
    if (suggestions.improvements) {
      for (const improvement of suggestions.improvements) {
        await storage.createActivity({
          userId,
          type: "content_suggestion",
          title: improvement.title || "Content optimization tip",
          amount: improvement.impact || "Medium impact",
          entityId: null
        });
      }
    }

  } catch (error) {
    console.error("Error generating suggestions:", error);
  }
}

export async function runAutomationCycle(userId: number, niche: string): Promise<void> {
  console.log(`Running automation cycle for user ${userId} in ${niche} niche`);
  
  try {
    // 1. Optimize existing content and links
    await autoOptimizeContent(userId);
    
    // 2. Generate new daily content
    const contentPlan: ContentPlan = {
      niche,
      platforms: ["instagram", "tiktok", "twitter"],
      postsPerDay: 2,
      contentTypes: ["educational", "promotional", "engaging"]
    };
    
    await generateDailyContent(userId, contentPlan);
    
    // 3. Discover new affiliate opportunities
    const products = await discoverProfitableProducts(niche, 0);
    if (products.length > 0) {
      const topProduct = products[0];
      await storage.createActivity({
        userId,
        type: "opportunity_found",
        title: `New opportunity: ${topProduct.name}`,
        amount: `${topProduct.estimatedCommission}% commission`,
        entityId: null
      });
    }
    
    console.log("Automation cycle completed successfully");
    
  } catch (error) {
    console.error("Error in automation cycle:", error);
  }
}