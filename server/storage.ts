import { 
  users, affiliateLinks, socialPosts, leads, analytics, activities,
  type User, type InsertUser,
  type AffiliateLink, type InsertAffiliateLink,
  type SocialPost, type InsertSocialPost,
  type Lead, type InsertLead,
  type Analytics, type InsertAnalytics,
  type Activity, type InsertActivity
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, gte, sql } from "drizzle-orm";

export interface IStorage {
  // Users
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Affiliate Links
  getAffiliateLinks(userId: number): Promise<AffiliateLink[]>;
  getAffiliateLinkById(id: number): Promise<AffiliateLink | undefined>;
  createAffiliateLink(link: InsertAffiliateLink): Promise<AffiliateLink>;
  updateAffiliateLink(id: number, updates: Partial<InsertAffiliateLink>): Promise<AffiliateLink | undefined>;
  deleteAffiliateLink(id: number): Promise<boolean>;
  incrementLinkClicks(id: number): Promise<void>;
  incrementLinkConversions(id: number, revenue: number): Promise<void>;

  // Social Posts
  getSocialPosts(userId: number): Promise<SocialPost[]>;
  getSocialPostById(id: number): Promise<SocialPost | undefined>;
  createSocialPost(post: InsertSocialPost): Promise<SocialPost>;
  updateSocialPost(id: number, updates: Partial<InsertSocialPost>): Promise<SocialPost | undefined>;
  deleteSocialPost(id: number): Promise<boolean>;
  getScheduledPosts(userId: number): Promise<SocialPost[]>;

  // Leads
  getLeads(userId: number): Promise<Lead[]>;
  getLeadById(id: number): Promise<Lead | undefined>;
  createLead(lead: InsertLead): Promise<Lead>;
  updateLead(id: number, updates: Partial<InsertLead>): Promise<Lead | undefined>;
  deleteLead(id: number): Promise<boolean>;

  // Analytics
  getAnalytics(userId: number, days: number): Promise<Analytics[]>;
  upsertAnalytics(analytics: InsertAnalytics): Promise<Analytics>;
  getDashboardMetrics(userId: number): Promise<{
    totalClicks: number;
    conversionRate: number;
    activeLinks: number;
    newLeads: number;
    dailyRevenue: number;
    totalRevenue: number;
  }>;

  // Activities
  getRecentActivities(userId: number, limit: number): Promise<Activity[]>;
  createActivity(activity: InsertActivity): Promise<Activity>;
}

export class MemStorage implements IStorage {
  private users: Map<number, User> = new Map();
  private affiliateLinks: Map<number, AffiliateLink> = new Map();
  private socialPosts: Map<number, SocialPost> = new Map();
  private leads: Map<number, Lead> = new Map();
  private analytics: Map<string, Analytics> = new Map();
  private activities: Map<number, Activity> = new Map();
  private currentId = 1;

  constructor() {
    // Initialize with demo user
    this.createUser({ username: "demo", password: "demo" });
  }

  // Users
  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.username === username);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = this.currentId++;
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  // Affiliate Links
  async getAffiliateLinks(userId: number): Promise<AffiliateLink[]> {
    return Array.from(this.affiliateLinks.values()).filter(link => link.userId === userId);
  }

  async getAffiliateLinkById(id: number): Promise<AffiliateLink | undefined> {
    return this.affiliateLinks.get(id);
  }

  async createAffiliateLink(insertLink: InsertAffiliateLink): Promise<AffiliateLink> {
    const id = this.currentId++;
    const link: AffiliateLink = {
      ...insertLink,
      id,
      clicks: insertLink.clicks || 0,
      conversions: insertLink.conversions || 0,
      revenue: insertLink.revenue || "0.00",
      isActive: insertLink.isActive !== undefined ? insertLink.isActive : true,
      createdAt: new Date(),
    };
    this.affiliateLinks.set(id, link);
    return link;
  }

  async updateAffiliateLink(id: number, updates: Partial<InsertAffiliateLink>): Promise<AffiliateLink | undefined> {
    const link = this.affiliateLinks.get(id);
    if (!link) return undefined;
    
    const updatedLink = { ...link, ...updates };
    this.affiliateLinks.set(id, updatedLink);
    return updatedLink;
  }

  async deleteAffiliateLink(id: number): Promise<boolean> {
    return this.affiliateLinks.delete(id);
  }

  async incrementLinkClicks(id: number): Promise<void> {
    const link = this.affiliateLinks.get(id);
    if (link) {
      link.clicks = (link.clicks || 0) + 1;
      this.affiliateLinks.set(id, link);
    }
  }

  async incrementLinkConversions(id: number, revenue: number): Promise<void> {
    const link = this.affiliateLinks.get(id);
    if (link) {
      link.conversions = (link.conversions || 0) + 1;
      link.revenue = (parseFloat(link.revenue || "0") + revenue).toFixed(2);
      this.affiliateLinks.set(id, link);
    }
  }

  // Social Posts
  async getSocialPosts(userId: number): Promise<SocialPost[]> {
    return Array.from(this.socialPosts.values()).filter(post => post.userId === userId);
  }

  async getSocialPostById(id: number): Promise<SocialPost | undefined> {
    return this.socialPosts.get(id);
  }

  async createSocialPost(insertPost: InsertSocialPost): Promise<SocialPost> {
    const id = this.currentId++;
    const post: SocialPost = {
      ...insertPost,
      id,
      status: insertPost.status || "draft",
      engagement: insertPost.engagement || 0,
      createdAt: new Date(),
      publishedAt: null,
      scheduledAt: insertPost.scheduledAt || null,
      affiliateLinkId: insertPost.affiliateLinkId || null,
    };
    this.socialPosts.set(id, post);
    return post;
  }

  async updateSocialPost(id: number, updates: Partial<InsertSocialPost>): Promise<SocialPost | undefined> {
    const post = this.socialPosts.get(id);
    if (!post) return undefined;
    
    const updatedPost = { ...post, ...updates };
    if (updates.status === "published" && !post.publishedAt) {
      updatedPost.publishedAt = new Date();
    }
    this.socialPosts.set(id, updatedPost);
    return updatedPost;
  }

  async deleteSocialPost(id: number): Promise<boolean> {
    return this.socialPosts.delete(id);
  }

  async getScheduledPosts(userId: number): Promise<SocialPost[]> {
    return Array.from(this.socialPosts.values())
      .filter(post => post.userId === userId && post.status === "scheduled")
      .sort((a, b) => (a.scheduledAt?.getTime() || 0) - (b.scheduledAt?.getTime() || 0));
  }

  // Leads
  async getLeads(userId: number): Promise<Lead[]> {
    return Array.from(this.leads.values()).filter(lead => lead.userId === userId);
  }

  async getLeadById(id: number): Promise<Lead | undefined> {
    return this.leads.get(id);
  }

  async createLead(insertLead: InsertLead): Promise<Lead> {
    const id = this.currentId++;
    const lead: Lead = {
      ...insertLead,
      id,
      status: insertLead.status || "new",
      createdAt: new Date(),
      name: insertLead.name || null,
      source: insertLead.source || null,
      affiliateLinkId: insertLead.affiliateLinkId || null,
    };
    this.leads.set(id, lead);
    return lead;
  }

  async updateLead(id: number, updates: Partial<InsertLead>): Promise<Lead | undefined> {
    const lead = this.leads.get(id);
    if (!lead) return undefined;
    
    const updatedLead = { ...lead, ...updates };
    this.leads.set(id, updatedLead);
    return updatedLead;
  }

  async deleteLead(id: number): Promise<boolean> {
    return this.leads.delete(id);
  }

  // Analytics
  async getAnalytics(userId: number, days: number): Promise<Analytics[]> {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);
    
    return Array.from(this.analytics.values())
      .filter(analytics => 
        analytics.userId === userId && 
        analytics.date >= cutoffDate
      )
      .sort((a, b) => a.date.getTime() - b.date.getTime());
  }

  async upsertAnalytics(insertAnalytics: InsertAnalytics): Promise<Analytics> {
    const key = `${insertAnalytics.userId}-${insertAnalytics.date.toDateString()}`;
    const existing = this.analytics.get(key);
    
    if (existing) {
      const updated = { ...existing, ...insertAnalytics };
      this.analytics.set(key, updated);
      return updated;
    } else {
      const id = this.currentId++;
      const analytics: Analytics = { 
        ...insertAnalytics, 
        id,
        totalClicks: insertAnalytics.totalClicks || null,
        totalConversions: insertAnalytics.totalConversions || null,
        totalRevenue: insertAnalytics.totalRevenue || null,
        newLeads: insertAnalytics.newLeads || null,
      };
      this.analytics.set(key, analytics);
      return analytics;
    }
  }

  async getDashboardMetrics(userId: number): Promise<{
    totalClicks: number;
    conversionRate: number;
    activeLinks: number;
    newLeads: number;
    dailyRevenue: number;
    totalRevenue: number;
  }> {
    const links = await this.getAffiliateLinks(userId);
    const leads = await this.getLeads(userId);
    const today = new Date().toDateString();
    const todayAnalytics = this.analytics.get(`${userId}-${today}`);

    const totalClicks = links.reduce((sum, link) => sum + (link.clicks || 0), 0);
    const totalConversions = links.reduce((sum, link) => sum + (link.conversions || 0), 0);
    const activeLinks = links.filter(link => link.isActive).length;
    const newLeads = leads.filter(lead => 
      lead.createdAt && lead.createdAt.toDateString() === today
    ).length;
    const totalRevenue = links.reduce((sum, link) => sum + parseFloat(link.revenue || "0"), 0);
    const dailyRevenue = todayAnalytics ? parseFloat(todayAnalytics.totalRevenue || "0") : totalRevenue;

    return {
      totalClicks,
      conversionRate: totalClicks > 0 ? (totalConversions / totalClicks) * 100 : 0,
      activeLinks,
      newLeads,
      dailyRevenue,
      totalRevenue,
    };
  }

  // Activities
  async getRecentActivities(userId: number, limit: number): Promise<Activity[]> {
    return Array.from(this.activities.values())
      .filter(activity => activity.userId === userId)
      .sort((a, b) => (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0))
      .slice(0, limit);
  }

  async createActivity(insertActivity: InsertActivity): Promise<Activity> {
    const id = this.currentId++;
    const activity: Activity = {
      ...insertActivity,
      id,
      createdAt: new Date(),
      amount: insertActivity.amount || null,
      entityId: insertActivity.entityId || null,
    };
    this.activities.set(id, activity);
    return activity;
  }
}

// Database Storage Implementation
export class DatabaseStorage implements IStorage {
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  // Affiliate Links
  async getAffiliateLinks(userId: number): Promise<AffiliateLink[]> {
    return await db.select().from(affiliateLinks).where(eq(affiliateLinks.userId, userId));
  }

  async getAffiliateLinkById(id: number): Promise<AffiliateLink | undefined> {
    const [link] = await db.select().from(affiliateLinks).where(eq(affiliateLinks.id, id));
    return link || undefined;
  }

  async createAffiliateLink(insertLink: InsertAffiliateLink): Promise<AffiliateLink> {
    const [link] = await db
      .insert(affiliateLinks)
      .values(insertLink)
      .returning();
    return link;
  }

  async updateAffiliateLink(id: number, updates: Partial<InsertAffiliateLink>): Promise<AffiliateLink | undefined> {
    const [link] = await db
      .update(affiliateLinks)
      .set(updates)
      .where(eq(affiliateLinks.id, id))
      .returning();
    return link || undefined;
  }

  async deleteAffiliateLink(id: number): Promise<boolean> {
    const result = await db.delete(affiliateLinks).where(eq(affiliateLinks.id, id));
    return result.rowCount > 0;
  }

  async incrementLinkClicks(id: number): Promise<void> {
    await db
      .update(affiliateLinks)
      .set({ clicks: sql`${affiliateLinks.clicks} + 1` })
      .where(eq(affiliateLinks.id, id));
  }

  async incrementLinkConversions(id: number, revenue: number): Promise<void> {
    await db
      .update(affiliateLinks)
      .set({ 
        conversions: sql`${affiliateLinks.conversions} + 1`,
        revenue: sql`${affiliateLinks.revenue} + ${revenue}`
      })
      .where(eq(affiliateLinks.id, id));
  }

  // Social Posts
  async getSocialPosts(userId: number): Promise<SocialPost[]> {
    return await db.select().from(socialPosts).where(eq(socialPosts.userId, userId));
  }

  async getSocialPostById(id: number): Promise<SocialPost | undefined> {
    const [post] = await db.select().from(socialPosts).where(eq(socialPosts.id, id));
    return post || undefined;
  }

  async createSocialPost(insertPost: InsertSocialPost): Promise<SocialPost> {
    const [post] = await db
      .insert(socialPosts)
      .values(insertPost)
      .returning();
    return post;
  }

  async updateSocialPost(id: number, updates: Partial<InsertSocialPost>): Promise<SocialPost | undefined> {
    const [post] = await db
      .update(socialPosts)
      .set(updates)
      .where(eq(socialPosts.id, id))
      .returning();
    return post || undefined;
  }

  async deleteSocialPost(id: number): Promise<boolean> {
    const result = await db.delete(socialPosts).where(eq(socialPosts.id, id));
    return result.rowCount > 0;
  }

  async getScheduledPosts(userId: number): Promise<SocialPost[]> {
    return await db
      .select()
      .from(socialPosts)
      .where(
        and(
          eq(socialPosts.userId, userId),
          eq(socialPosts.status, "scheduled")
        )
      );
  }

  // Leads
  async getLeads(userId: number): Promise<Lead[]> {
    return await db.select().from(leads).where(eq(leads.userId, userId));
  }

  async getLeadById(id: number): Promise<Lead | undefined> {
    const [lead] = await db.select().from(leads).where(eq(leads.id, id));
    return lead || undefined;
  }

  async createLead(insertLead: InsertLead): Promise<Lead> {
    const [lead] = await db
      .insert(leads)
      .values(insertLead)
      .returning();
    return lead;
  }

  async updateLead(id: number, updates: Partial<InsertLead>): Promise<Lead | undefined> {
    const [lead] = await db
      .update(leads)
      .set(updates)
      .where(eq(leads.id, id))
      .returning();
    return lead || undefined;
  }

  async deleteLead(id: number): Promise<boolean> {
    const result = await db.delete(leads).where(eq(leads.id, id));
    return result.rowCount > 0;
  }

  // Analytics
  async getAnalytics(userId: number, days: number): Promise<Analytics[]> {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);
    
    return await db
      .select()
      .from(analytics)
      .where(
        and(
          eq(analytics.userId, userId),
          gte(analytics.date, startDate)
        )
      )
      .orderBy(analytics.date);
  }

  async upsertAnalytics(insertAnalytics: InsertAnalytics): Promise<Analytics> {
    const [existing] = await db
      .select()
      .from(analytics)
      .where(
        and(
          eq(analytics.userId, insertAnalytics.userId),
          eq(analytics.date, insertAnalytics.date)
        )
      );

    if (existing) {
      const [updated] = await db
        .update(analytics)
        .set(insertAnalytics)
        .where(eq(analytics.id, existing.id))
        .returning();
      return updated;
    } else {
      const [created] = await db
        .insert(analytics)
        .values(insertAnalytics)
        .returning();
      return created;
    }
  }

  async getDashboardMetrics(userId: number): Promise<{
    totalClicks: number;
    conversionRate: number;
    activeLinks: number;
    newLeads: number;
    dailyRevenue: number;
    totalRevenue: number;
  }> {
    // Get affiliate links metrics
    const linksData = await db
      .select({
        totalClicks: sql<number>`sum(${affiliateLinks.clicks})`,
        totalConversions: sql<number>`sum(${affiliateLinks.conversions})`,
        totalRevenue: sql<number>`sum(${affiliateLinks.revenue})`,
        activeLinks: sql<number>`count(*)`
      })
      .from(affiliateLinks)
      .where(eq(affiliateLinks.userId, userId));

    // Get today's leads
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const [todayLeads] = await db
      .select({ count: sql<number>`count(*)` })
      .from(leads)
      .where(
        and(
          eq(leads.userId, userId),
          gte(leads.createdAt, today),
          sql`${leads.createdAt} < ${tomorrow}`
        )
      );

    // Get today's revenue
    const [todayAnalytics] = await db
      .select()
      .from(analytics)
      .where(
        and(
          eq(analytics.userId, userId),
          eq(analytics.date, today)
        )
      );

    const metrics = linksData[0];
    const totalClicks = metrics?.totalClicks || 0;
    const totalConversions = metrics?.totalConversions || 0;
    const totalRevenue = metrics?.totalRevenue || 0;
    const activeLinks = metrics?.activeLinks || 0;
    const newLeads = todayLeads?.count || 0;
    const dailyRevenue = parseFloat(todayAnalytics?.totalRevenue || "0");

    return {
      totalClicks,
      conversionRate: totalClicks > 0 ? (totalConversions / totalClicks) * 100 : 0,
      activeLinks,
      newLeads,
      dailyRevenue,
      totalRevenue,
    };
  }

  // Activities
  async getRecentActivities(userId: number, limit: number): Promise<Activity[]> {
    return await db
      .select()
      .from(activities)
      .where(eq(activities.userId, userId))
      .orderBy(desc(activities.createdAt))
      .limit(limit);
  }

  async createActivity(insertActivity: InsertActivity): Promise<Activity> {
    const [activity] = await db
      .insert(activities)
      .values(insertActivity)
      .returning();
    return activity;
  }
}

export const storage = new DatabaseStorage();
