// Pre-built content templates to avoid API quota issues
export interface ContentTemplate {
  type: string;
  title: string;
  content: string;
  hashtags: string[];
  platform: string;
  niche: string;
}

export const CONTENT_TEMPLATES: ContentTemplate[] = [
  // Fitness Templates
  {
    type: "workout_tip",
    title: "Quick Morning Workout",
    content: "Start your day with this 5-minute morning routine! 💪 These simple exercises will boost your energy and metabolism all day long. No equipment needed - just you and your determination!",
    hashtags: ["fitness", "morningworkout", "healthylifestyle", "noequipment", "quickworkout", "fitnessmotivation", "wellness", "exercise", "healthy", "workout"],
    platform: "instagram",
    niche: "fitness"
  },
  {
    type: "nutrition_tip",
    title: "Protein Power Breakfast",
    content: "Fuel your gains with this protein-packed breakfast! 🥚 High protein meals keep you satisfied longer and support muscle recovery. Try these simple recipes that take under 10 minutes!",
    hashtags: ["protein", "breakfast", "nutrition", "healthyeating", "mealprep", "fitness", "muscle", "recovery", "healthyfood", "gains"],
    platform: "instagram",
    niche: "fitness"
  },
  
  // Tech Templates
  {
    type: "tech_review",
    title: "Game-Changing Tech",
    content: "This gadget completely changed my workflow! 🚀 If you're looking to boost productivity and save time, this is a must-have. The features are incredible and it's surprisingly affordable.",
    hashtags: ["tech", "productivity", "gadgets", "workflow", "techreview", "innovation", "efficient", "musthave", "technology", "gamechanger"],
    platform: "instagram",
    niche: "tech"
  },
  {
    type: "tech_tip",
    title: "Productivity Hack",
    content: "One simple setting change that will save you hours every week! ⚡ Most people don't know about this feature, but once you enable it, you'll wonder how you lived without it.",
    hashtags: ["productivity", "techhacks", "timesaver", "efficient", "workflow", "tips", "technology", "hacks", "productivity", "lifehack"],
    platform: "instagram",
    niche: "tech"
  },

  // Beauty Templates
  {
    type: "skincare_routine",
    title: "Glowing Skin Secret",
    content: "The one product that transformed my skin! ✨ After trying countless products, this is the holy grail that actually delivers results. Your skin will thank you!",
    hashtags: ["skincare", "glowingskin", "beauty", "skincareproducts", "healthyskin", "beautytips", "selfcare", "skincareroutine", "natural", "radiant"],
    platform: "instagram",
    niche: "beauty"
  },
  {
    type: "makeup_tip",
    title: "Quick Makeup Look",
    content: "5-minute makeup look that's perfect for busy mornings! 💄 These simple steps will have you looking polished and put-together in no time. Perfect for work or weekend!",
    hashtags: ["makeup", "quickmakeup", "beauty", "makeuphacks", "beautytips", "morningmakeup", "easymakeup", "natural", "makeupartist", "beautyhacks"],
    platform: "instagram",
    niche: "beauty"
  },

  // Finance Templates
  {
    type: "money_tip",
    title: "Smart Investment Move",
    content: "This investment strategy helped me build wealth faster than I ever imagined! 📈 It's simple, low-risk, and perfect for beginners. Start building your financial future today!",
    hashtags: ["investing", "wealth", "financialfreedom", "money", "personalfinance", "investment", "financetips", "wealthbuilding", "smartmoney", "financial"],
    platform: "instagram",
    niche: "finance"
  },
  {
    type: "savings_tip",
    title: "Money-Saving Hack",
    content: "Save $500+ every month with this simple trick! 💰 It's something everyone can do but most people overlook. Your future self will thank you for starting today!",
    hashtags: ["savings", "moneysaving", "personalfinance", "budgeting", "financetips", "frugal", "money", "wealth", "financial", "budgetingtips"],
    platform: "instagram",
    niche: "finance"
  }
];

export const AFFILIATE_PRODUCTS = {
  fitness: [
    {
      name: "Resistance Bands Set",
      category: "fitness equipment",
      description: "Complete home gym in a compact set - perfect for strength training anywhere",
      estimatedCommission: 15,
      marketDemand: "high" as const,
      competitionLevel: "medium" as const
    },
    {
      name: "Protein Powder",
      category: "supplements",
      description: "High-quality whey protein for muscle building and recovery",
      estimatedCommission: 25,
      marketDemand: "high" as const,
      competitionLevel: "high" as const
    },
    {
      name: "Fitness Tracker",
      category: "wearables",
      description: "Advanced fitness tracking with heart rate monitoring and sleep analysis",
      estimatedCommission: 8,
      marketDemand: "high" as const,
      competitionLevel: "high" as const
    }
  ],
  tech: [
    {
      name: "Wireless Earbuds",
      category: "audio",
      description: "Premium sound quality with noise cancellation for work and travel",
      estimatedCommission: 12,
      marketDemand: "high" as const,
      competitionLevel: "high" as const
    },
    {
      name: "Productivity Software",
      category: "software",
      description: "All-in-one workspace tool for project management and collaboration",
      estimatedCommission: 30,
      marketDemand: "medium" as const,
      competitionLevel: "medium" as const
    },
    {
      name: "Portable Charger",
      category: "accessories",
      description: "Fast-charging power bank with multiple device compatibility",
      estimatedCommission: 20,
      marketDemand: "high" as const,
      competitionLevel: "medium" as const
    }
  ],
  beauty: [
    {
      name: "Skincare Set",
      category: "skincare",
      description: "Complete anti-aging routine with natural ingredients",
      estimatedCommission: 35,
      marketDemand: "high" as const,
      competitionLevel: "high" as const
    },
    {
      name: "Makeup Brushes",
      category: "tools",
      description: "Professional-grade makeup brush set for flawless application",
      estimatedCommission: 25,
      marketDemand: "medium" as const,
      competitionLevel: "medium" as const
    },
    {
      name: "Hair Styling Tool",
      category: "hair care",
      description: "Multi-functional styling tool for salon-quality results at home",
      estimatedCommission: 18,
      marketDemand: "high" as const,
      competitionLevel: "medium" as const
    }
  ],
  finance: [
    {
      name: "Investment Course",
      category: "education",
      description: "Comprehensive investing course for beginners to advanced traders",
      estimatedCommission: 50,
      marketDemand: "medium" as const,
      competitionLevel: "low" as const
    },
    {
      name: "Budgeting App",
      category: "software",
      description: "AI-powered personal finance app with automated savings features",
      estimatedCommission: 40,
      marketDemand: "medium" as const,
      competitionLevel: "medium" as const
    },
    {
      name: "Financial Planning Tool",
      category: "tools",
      description: "Retirement and investment planning calculator with professional insights",
      estimatedCommission: 35,
      marketDemand: "low" as const,
      competitionLevel: "low" as const
    }
  ]
};

export function getTemplatesForNiche(niche: string, platform: string = "instagram"): ContentTemplate[] {
  return CONTENT_TEMPLATES.filter(template => 
    template.niche.toLowerCase() === niche.toLowerCase() && 
    template.platform.toLowerCase() === platform.toLowerCase()
  );
}

export function getProductsForNiche(niche: string) {
  const normalizedNiche = niche.toLowerCase();
  const products = AFFILIATE_PRODUCTS[normalizedNiche as keyof typeof AFFILIATE_PRODUCTS];
  console.log(`Looking for products in niche: ${normalizedNiche}, found: ${products?.length || 0}`);
  return products || [];
}

export function generateContentFromTemplate(template: ContentTemplate, productName?: string): {
  content: string;
  hashtags: string[];
  callToAction: string;
} {
  let content = template.content;
  
  // Add product mention if provided
  if (productName) {
    content += ` Check out the ${productName} - link in bio! 🔗`;
  }
  
  const callToAction = productName 
    ? `Ready to try the ${productName}? Link in bio for exclusive deals!`
    : "Want to learn more? Follow for daily tips and recommendations!";
    
  return {
    content,
    hashtags: template.hashtags,
    callToAction
  };
}