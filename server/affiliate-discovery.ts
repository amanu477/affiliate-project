import OpenAI from "openai";
import { storage } from "./storage";
import { InsertAffiliateLink } from "@shared/schema";
import { getProductsForNiche } from "./templates";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export interface ProductRecommendation {
  name: string;
  category: string;
  estimatedCommission: number;
  affiliateProgram: string;
  searchQuery: string;
  reasoning: string;
  marketDemand: "high" | "medium" | "low";
  competitionLevel: "low" | "medium" | "high";
}

export interface AffiliateProgramInfo {
  name: string;
  commissionRate: string;
  cookieDuration: string;
  productTypes: string[];
  signupUrl: string;
  requirements: string;
}

// High-converting affiliate programs database
const TOP_AFFILIATE_PROGRAMS: AffiliateProgramInfo[] = [
  {
    name: "Amazon Associates",
    commissionRate: "1-10%",
    cookieDuration: "24 hours",
    productTypes: ["electronics", "books", "home", "fashion", "health"],
    signupUrl: "https://affiliate-program.amazon.com",
    requirements: "Website/social media presence"
  },
  {
    name: "ClickBank",
    commissionRate: "20-75%",
    cookieDuration: "60 days",
    productTypes: ["digital products", "courses", "software", "health", "finance"],
    signupUrl: "https://clickbank.com",
    requirements: "None"
  },
  {
    name: "ShareASale",
    commissionRate: "5-30%",
    cookieDuration: "30-90 days",
    productTypes: ["fashion", "tech", "home", "beauty", "fitness"],
    signupUrl: "https://shareasale.com",
    requirements: "Active website"
  },
  {
    name: "Commission Junction (CJ)",
    commissionRate: "3-25%",
    cookieDuration: "30-90 days",
    productTypes: ["brands", "retail", "travel", "finance", "tech"],
    signupUrl: "https://cj.com",
    requirements: "Professional website"
  }
];

export async function discoverProfitableProducts(niche: string, budget: number = 0): Promise<ProductRecommendation[]> {
  // Always use template-based product discovery to avoid API quota issues
  const templateProducts = getProductsForNiche(niche);
  
  console.log(`Discovering products for niche: ${niche}, found ${templateProducts.length} template products`);
  
  if (templateProducts.length > 0) {
    const recommendations = templateProducts.map(product => ({
      name: product.name,
      category: product.category,
      estimatedCommission: product.estimatedCommission,
      affiliateProgram: "Multiple Programs Available",
      searchQuery: `${product.name} affiliate program`,
      reasoning: product.description,
      marketDemand: product.marketDemand,
      competitionLevel: product.competitionLevel
    }));
    
    console.log(`Returning ${recommendations.length} product recommendations`);
    return recommendations;
  }

  // Create generic products for unsupported niches
  const genericProducts: ProductRecommendation[] = [
    {
      name: `${niche.charAt(0).toUpperCase() + niche.slice(1)} Starter Kit`,
      category: "beginner tools",
      estimatedCommission: 20,
      affiliateProgram: "Multiple Programs Available",
      searchQuery: `${niche} starter kit affiliate`,
      reasoning: `Essential starter kit for ${niche} enthusiasts`,
      marketDemand: "medium" as const,
      competitionLevel: "medium" as const
    },
    {
      name: `${niche.charAt(0).toUpperCase() + niche.slice(1)} Course`,
      category: "education",
      estimatedCommission: 35,
      affiliateProgram: "Multiple Programs Available",
      searchQuery: `${niche} course affiliate`,
      reasoning: `Comprehensive ${niche} training course`,
      marketDemand: "high" as const,
      competitionLevel: "low" as const
    },
    {
      name: `Premium ${niche.charAt(0).toUpperCase() + niche.slice(1)} Tool`,
      category: "tools",
      estimatedCommission: 25,
      affiliateProgram: "Multiple Programs Available", 
      searchQuery: `${niche} tools affiliate`,
      reasoning: `Professional-grade tool for ${niche}`,
      marketDemand: "medium" as const,
      competitionLevel: "medium" as const
    }
  ];

  console.log(`No templates found for ${niche}, returning ${genericProducts.length} generic products`);
  return genericProducts;
}

export async function generateAffiliateContent(product: ProductRecommendation, platform: string): Promise<{
  content: string;
  hashtags: string[];
  callToAction: string;
}> {
  const prompt = `Create engaging ${platform} content for affiliate marketing of "${product.name}" in the ${product.category} category.

Product details:
- Name: ${product.name}
- Category: ${product.category}
- Commission: ${product.estimatedCommission}%
- Reasoning: ${product.reasoning}

Requirements:
- Platform: ${platform}
- Focus on benefits and value
- Include natural affiliate link placement
- Add compelling call-to-action
- Use persuasive but authentic tone
- Highlight problem-solving aspects

Provide:
1. Main content text (optimized for ${platform})
2. Relevant hashtags (10-15)
3. Strong call-to-action

Respond in JSON format.`;

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o", // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
      messages: [
        {
          role: "system",
          content: "You are an expert social media content creator specializing in affiliate marketing. Create authentic, engaging content that converts."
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
    return {
      content: result.content || "",
      hashtags: result.hashtags || [],
      callToAction: result.callToAction || ""
    };
  } catch (error) {
    console.error("Error generating content:", error);
    return {
      content: "",
      hashtags: [],
      callToAction: ""
    };
  }
}

export async function autoCreateAffiliateLinks(userId: number, niche: string, count: number = 5): Promise<void> {
  try {
    // Discover profitable products
    const products = await discoverProfitableProducts(niche);
    const topProducts = products.slice(0, count);

    // Create affiliate links for each product
    for (const product of topProducts) {
      const affiliateLink: InsertAffiliateLink = {
        userId,
        name: product.name,
        url: `https://example-affiliate-link.com/${product.name.toLowerCase().replace(/\s+/g, '-')}`,
        description: product.reasoning,
        category: product.category,
        clicks: 0,
        conversions: 0,
        revenue: "0.00"
      };

      await storage.createAffiliateLink(affiliateLink);

      // Create activity
      await storage.createActivity({
        userId,
        type: "affiliate_link_created",
        title: `Auto-discovered: ${product.name}`,
        amount: `${product.estimatedCommission}% commission`,
        entityId: null
      });
    }
  } catch (error) {
    console.error("Error auto-creating affiliate links:", error);
  }
}

export async function optimizeExistingLinks(userId: number): Promise<void> {
  try {
    const links = await storage.getAffiliateLinks(userId);
    
    for (const link of links) {
      // Analyze performance
      const conversionRate = link.clicks > 0 ? (link.conversions / link.clicks) * 100 : 0;
      
      if (conversionRate < 2 && link.clicks > 50) {
        // Low performing link - suggest optimization
        await storage.createActivity({
          userId,
          type: "optimization_suggestion",
          title: `Low conversion rate for ${link.name}`,
          amount: `${conversionRate.toFixed(1)}% conversion`,
          entityId: link.id
        });
      } else if (conversionRate > 5) {
        // High performing link - suggest scaling
        await storage.createActivity({
          userId,
          type: "scaling_opportunity",
          title: `High performer: ${link.name}`,
          amount: `${conversionRate.toFixed(1)}% conversion`,
          entityId: link.id
        });
      }
    }
  } catch (error) {
    console.error("Error optimizing links:", error);
  }
}