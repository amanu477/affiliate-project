import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { 
  insertAffiliateLinkSchema, 
  insertSocialPostSchema, 
  insertLeadSchema,
  insertActivitySchema 
} from "@shared/schema";
import { 
  generateSocialMediaContent, 
  optimizeContentForPlatform, 
  generateHashtags,
  analyzeContentPerformance,
  type ContentGenerationRequest 
} from "./openai";
import { discoverProfitableProducts, autoCreateAffiliateLinks, optimizeExistingLinks } from "./affiliate-discovery";
import { generateDailyContent, autoOptimizeContent, runAutomationCycle } from "./auto-content";
import { 
  discoverAffiliateOpportunities, 
  autoAddAffiliateLinks, 
  runComprehensiveDiscovery,
  scheduleAutomaticDiscovery,
  AFFILIATE_PLATFORMS 
} from "./auto-affiliate-discovery";

export async function registerRoutes(app: Express): Promise<Server> {
  const DEMO_USER_ID = 1;

  // Dashboard metrics
  app.get("/api/dashboard/metrics", async (req, res) => {
    try {
      const metrics = await storage.getDashboardMetrics(DEMO_USER_ID);
      res.json(metrics);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch dashboard metrics" });
    }
  });

  // Analytics
  app.get("/api/analytics", async (req, res) => {
    try {
      const days = parseInt(req.query.days as string) || 7;
      const analytics = await storage.getAnalytics(DEMO_USER_ID, days);
      res.json(analytics);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch analytics" });
    }
  });

  // Recent activities
  app.get("/api/activities", async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 10;
      const activities = await storage.getRecentActivities(DEMO_USER_ID, limit);
      res.json(activities);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch activities" });
    }
  });

  // Affiliate Links
  app.get("/api/affiliate-links", async (req, res) => {
    try {
      const links = await storage.getAffiliateLinks(DEMO_USER_ID);
      res.json(links);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch affiliate links" });
    }
  });

  app.post("/api/affiliate-links", async (req, res) => {
    try {
      const validatedData = insertAffiliateLinkSchema.parse({
        ...req.body,
        userId: DEMO_USER_ID,
      });
      
      // Generate short URL if not provided
      if (!validatedData.shortUrl) {
        const shortCode = Math.random().toString(36).substring(2, 8);
        validatedData.shortUrl = `bit.ly/${shortCode}`;
      }

      const link = await storage.createAffiliateLink(validatedData);
      
      // Create activity
      await storage.createActivity({
        userId: DEMO_USER_ID,
        type: "link_created",
        title: `Created new affiliate link: ${link.title}`,
        entityId: link.id,
      });
      
      res.json(link);
    } catch (error) {
      res.status(400).json({ error: "Invalid affiliate link data" });
    }
  });

  app.patch("/api/affiliate-links/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const updates = req.body;
      const link = await storage.updateAffiliateLink(id, updates);
      
      if (!link) {
        return res.status(404).json({ error: "Affiliate link not found" });
      }
      
      res.json(link);
    } catch (error) {
      res.status(400).json({ error: "Failed to update affiliate link" });
    }
  });

  app.delete("/api/affiliate-links/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const success = await storage.deleteAffiliateLink(id);
      
      if (!success) {
        return res.status(404).json({ error: "Affiliate link not found" });
      }
      
      res.json({ success: true });
    } catch (error) {
      res.status(400).json({ error: "Failed to delete affiliate link" });
    }
  });

  // Track link clicks
  app.post("/api/affiliate-links/:id/click", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.incrementLinkClicks(id);
      
      const link = await storage.getAffiliateLinkById(id);
      if (link) {
        await storage.createActivity({
          userId: DEMO_USER_ID,
          type: "click",
          title: `New click on ${link.title}`,
          entityId: link.id,
        });
      }
      
      res.json({ success: true });
    } catch (error) {
      res.status(400).json({ error: "Failed to track click" });
    }
  });

  // Social Posts
  app.get("/api/social-posts", async (req, res) => {
    try {
      const posts = await storage.getSocialPosts(DEMO_USER_ID);
      res.json(posts);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch social posts" });
    }
  });

  app.get("/api/social-posts/scheduled", async (req, res) => {
    try {
      const posts = await storage.getScheduledPosts(DEMO_USER_ID);
      res.json(posts);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch scheduled posts" });
    }
  });

  app.post("/api/social-posts", async (req, res) => {
    try {
      const validatedData = insertSocialPostSchema.parse({
        ...req.body,
        userId: DEMO_USER_ID,
      });
      
      const post = await storage.createSocialPost(validatedData);
      
      await storage.createActivity({
        userId: DEMO_USER_ID,
        type: "post",
        title: `Created ${post.platform} post`,
        entityId: post.id,
      });
      
      res.json(post);
    } catch (error) {
      res.status(400).json({ error: "Invalid social post data" });
    }
  });

  app.patch("/api/social-posts/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const updates = req.body;
      const post = await storage.updateSocialPost(id, updates);
      
      if (!post) {
        return res.status(404).json({ error: "Social post not found" });
      }
      
      res.json(post);
    } catch (error) {
      res.status(400).json({ error: "Failed to update social post" });
    }
  });

  app.delete("/api/social-posts/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const success = await storage.deleteSocialPost(id);
      
      if (!success) {
        return res.status(404).json({ error: "Social post not found" });
      }
      
      res.json({ success: true });
    } catch (error) {
      res.status(400).json({ error: "Failed to delete social post" });
    }
  });

  // AI Content Generation
  app.post("/api/ai/generate-content", async (req, res) => {
    try {
      const request: ContentGenerationRequest = req.body;
      const content = await generateSocialMediaContent(request);
      
      await storage.createActivity({
        userId: DEMO_USER_ID,
        type: "content_generated",
        title: `AI generated ${content.length} social media posts`,
      });
      
      res.json(content);
    } catch (error) {
      res.status(500).json({ error: "Failed to generate content" });
    }
  });

  app.post("/api/ai/optimize-content", async (req, res) => {
    try {
      const { content, platform } = req.body;
      const optimizedContent = await optimizeContentForPlatform(content, platform);
      res.json({ optimizedContent });
    } catch (error) {
      res.status(500).json({ error: "Failed to optimize content" });
    }
  });

  app.post("/api/ai/generate-hashtags", async (req, res) => {
    try {
      const { content, platform, count } = req.body;
      const hashtags = await generateHashtags(content, platform, count);
      res.json({ hashtags });
    } catch (error) {
      res.status(500).json({ error: "Failed to generate hashtags" });
    }
  });

  app.post("/api/ai/analyze-content", async (req, res) => {
    try {
      const { content, platform } = req.body;
      const analysis = await analyzeContentPerformance(content, platform);
      res.json(analysis);
    } catch (error) {
      res.status(500).json({ error: "Failed to analyze content" });
    }
  });

  // Leads
  app.get("/api/leads", async (req, res) => {
    try {
      const leads = await storage.getLeads(DEMO_USER_ID);
      res.json(leads);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch leads" });
    }
  });

  app.post("/api/leads", async (req, res) => {
    try {
      const validatedData = insertLeadSchema.parse({
        ...req.body,
        userId: DEMO_USER_ID,
      });
      
      const lead = await storage.createLead(validatedData);
      
      await storage.createActivity({
        userId: DEMO_USER_ID,
        type: "lead",
        title: `New lead captured: ${lead.email}`,
        entityId: lead.id,
      });
      
      res.json(lead);
    } catch (error) {
      res.status(400).json({ error: "Invalid lead data" });
    }
  });

  app.patch("/api/leads/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const updates = req.body;
      const lead = await storage.updateLead(id, updates);
      
      if (!lead) {
        return res.status(404).json({ error: "Lead not found" });
      }
      
      res.json(lead);
    } catch (error) {
      res.status(400).json({ error: "Failed to update lead" });
    }
  });

  app.delete("/api/leads/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const success = await storage.deleteLead(id);
      
      if (!success) {
        return res.status(404).json({ error: "Lead not found" });
      }
      
      res.json({ success: true });
    } catch (error) {
      res.status(400).json({ error: "Failed to delete lead" });
    }
  });

  // Automation Endpoints
  app.post("/api/automation/discover-products", async (req, res) => {
    try {
      const { niche, budget = 0 } = req.body;
      const products = await discoverProfitableProducts(niche, budget);
      res.json({ products });
    } catch (error) {
      res.status(500).json({ error: "Failed to discover products" });
    }
  });

  app.post("/api/automation/auto-create-links", async (req, res) => {
    try {
      const { niche, count = 5 } = req.body;
      await autoCreateAffiliateLinks(DEMO_USER_ID, niche, count);
      res.json({ success: true, message: `Auto-created ${count} affiliate links for ${niche}` });
    } catch (error) {
      res.status(500).json({ error: "Failed to auto-create affiliate links" });
    }
  });

  app.post("/api/automation/optimize-links", async (req, res) => {
    try {
      await optimizeExistingLinks(DEMO_USER_ID);
      res.json({ success: true, message: "Link optimization analysis completed" });
    } catch (error) {
      res.status(500).json({ error: "Failed to optimize links" });
    }
  });

  app.post("/api/automation/generate-content", async (req, res) => {
    try {
      const { niche, platforms = ["instagram", "tiktok"], postsPerDay = 2 } = req.body;
      const contentPlan = { niche, platforms, postsPerDay, contentTypes: ["educational", "promotional"] };
      await generateDailyContent(DEMO_USER_ID, contentPlan);
      res.json({ success: true, message: `Generated content for ${platforms.join(", ")}` });
    } catch (error) {
      res.status(500).json({ error: "Failed to generate content" });
    }
  });

  app.post("/api/automation/optimize-content", async (req, res) => {
    try {
      await autoOptimizeContent(DEMO_USER_ID);
      res.json({ success: true, message: "Content optimization completed" });
    } catch (error) {
      res.status(500).json({ error: "Failed to optimize content" });
    }
  });

  app.post("/api/automation/run-cycle", async (req, res) => {
    try {
      const { niche } = req.body;
      await runAutomationCycle(DEMO_USER_ID, niche);
      res.json({ success: true, message: "Automation cycle completed successfully" });
    } catch (error) {
      res.status(500).json({ error: "Failed to run automation cycle" });
    }
  });

  // Advanced Multi-Platform Affiliate Discovery
  app.get("/api/affiliate-platforms", async (req, res) => {
    try {
      res.json({ platforms: AFFILIATE_PLATFORMS });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch affiliate platforms" });
    }
  });

  app.post("/api/automation/discover-opportunities", async (req, res) => {
    try {
      const { niche } = req.body;
      const opportunities = await discoverAffiliateOpportunities(niche, DEMO_USER_ID);
      res.json({ opportunities });
    } catch (error) {
      res.status(500).json({ error: "Failed to discover affiliate opportunities" });
    }
  });

  app.post("/api/automation/auto-add-links", async (req, res) => {
    try {
      const { niche, maxLinks = 5 } = req.body;
      const result = await autoAddAffiliateLinks(DEMO_USER_ID, niche, maxLinks);
      res.json(result);
    } catch (error) {
      res.status(500).json({ error: "Failed to auto-add affiliate links" });
    }
  });

  app.post("/api/automation/comprehensive-discovery", async (req, res) => {
    try {
      const result = await runComprehensiveDiscovery(DEMO_USER_ID);
      res.json(result);
    } catch (error) {
      res.status(500).json({ error: "Failed to run comprehensive discovery" });
    }
  });

  app.post("/api/automation/schedule-discovery", async (req, res) => {
    try {
      await scheduleAutomaticDiscovery(DEMO_USER_ID);
      res.json({ success: true, message: "Automatic discovery scheduled" });
    } catch (error) {
      res.status(500).json({ error: "Failed to schedule automatic discovery" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
