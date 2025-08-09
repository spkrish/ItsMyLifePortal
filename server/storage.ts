import { 
  type User, 
  type InsertUser, 
  type MediaUpload, 
  type InsertMediaUpload,
  type LifeGoal,
  type InsertLifeGoal,
  type Activity,
  type InsertActivity,
  users,
  mediaUploads,
  lifeGoals,
  activities
} from "@shared/schema";
import { randomUUID } from "crypto";
import { db } from "./db";
import { count, eq, desc, gte, isNotNull, isNull } from "drizzle-orm";

export interface IStorage {
  setupDatabase?(): Promise<any>;
  
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  getDashboardStats(): Promise<{
    mediaUploads: number;
    goalsCompleted: number;
    activeProjects: number;
    moodScore: number;
  }>;
  
  getRecentMediaUploads(limit?: number): Promise<MediaUpload[]>;
  createMediaUpload(upload: InsertMediaUpload): Promise<MediaUpload>;
  
  getLifeGoals(): Promise<LifeGoal[]>;
  createLifeGoal(goal: InsertLifeGoal): Promise<LifeGoal>;
  updateGoalProgress(id: string, progress: number, currentValue?: number): Promise<LifeGoal>;
  
  getRecentActivities(limit?: number): Promise<Activity[]>;
  createActivity(activity: InsertActivity): Promise<Activity>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private mediaUploads: Map<string, MediaUpload>;
  private lifeGoals: Map<string, LifeGoal>;
  private activities: Map<string, Activity>;

  constructor() {
    this.users = new Map();
    this.mediaUploads = new Map();
    this.lifeGoals = new Map();
    this.activities = new Map();
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { 
      ...insertUser, 
      id,
      createdAt: new Date()
    };
    this.users.set(id, user);
    return user;
  }

  async getDashboardStats() {
    const now = new Date();
    const thisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    
    const mediaUploadsThisMonth = Array.from(this.mediaUploads.values())
      .filter(upload => upload.uploadedAt && upload.uploadedAt >= thisMonth).length;
    
    const completedGoals = Array.from(this.lifeGoals.values())
      .filter(goal => goal.completedAt).length;
    
    const activeProjects = Array.from(this.lifeGoals.values())
      .filter(goal => !goal.completedAt).length;

    return {
      mediaUploads: mediaUploadsThisMonth,
      goalsCompleted: completedGoals,
      activeProjects: activeProjects,
      moodScore: 8.4 // This could be calculated from mood tracking data
    };
  }

  async getRecentMediaUploads(limit = 10): Promise<MediaUpload[]> {
    return Array.from(this.mediaUploads.values())
      .sort((a, b) => {
        const dateA = a.uploadedAt || new Date(0);
        const dateB = b.uploadedAt || new Date(0);
        return dateB.getTime() - dateA.getTime();
      })
      .slice(0, limit);
  }

  async createMediaUpload(insertUpload: InsertMediaUpload): Promise<MediaUpload> {
    const id = randomUUID();
    const upload: MediaUpload = {
      ...insertUpload,
      id,
      userId: null, // Would be set from authenticated user
      title: insertUpload.title || null,
      description: insertUpload.description || null,
      uploadedAt: new Date()
    };
    this.mediaUploads.set(id, upload);
    return upload;
  }

  async getLifeGoals(): Promise<LifeGoal[]> {
    return Array.from(this.lifeGoals.values())
      .sort((a, b) => {
        const dateA = a.createdAt || new Date(0);
        const dateB = b.createdAt || new Date(0);
        return dateB.getTime() - dateA.getTime();
      });
  }

  async createLifeGoal(insertGoal: InsertLifeGoal): Promise<LifeGoal> {
    const id = randomUUID();
    const goal: LifeGoal = {
      ...insertGoal,
      id,
      userId: null, // Would be set from authenticated user
      description: insertGoal.description || null,
      targetValue: insertGoal.targetValue || null,
      progress: 0,
      currentValue: 0,
      createdAt: new Date(),
      completedAt: null
    };
    this.lifeGoals.set(id, goal);
    return goal;
  }

  async updateGoalProgress(id: string, progress: number, currentValue?: number): Promise<LifeGoal> {
    const goal = this.lifeGoals.get(id);
    if (!goal) {
      throw new Error("Goal not found");
    }

    const updatedGoal: LifeGoal = {
      ...goal,
      progress,
      currentValue: currentValue ?? goal.currentValue,
      completedAt: progress >= 100 ? new Date() : null
    };

    this.lifeGoals.set(id, updatedGoal);
    return updatedGoal;
  }

  async getRecentActivities(limit = 10): Promise<Activity[]> {
    return Array.from(this.activities.values())
      .sort((a, b) => {
        const dateA = a.createdAt || new Date(0);
        const dateB = b.createdAt || new Date(0);
        return dateB.getTime() - dateA.getTime();
      })
      .slice(0, limit);
  }

  async createActivity(insertActivity: InsertActivity): Promise<Activity> {
    const id = randomUUID();
    const activity: Activity = {
      ...insertActivity,
      id,
      userId: null, // Would be set from authenticated user
      createdAt: new Date()
    };
    this.activities.set(id, activity);
    return activity;
  }
}

// PostgreSQL Storage Implementation
class PostgreSQLStorage implements IStorage {
  async setupDatabase(): Promise<any> {
    try {
      // Create tables using raw SQL since Drizzle kit has connection issues
      await db.execute(`
        CREATE TABLE IF NOT EXISTS "ItsMyLife"."users" (
          "id" text PRIMARY KEY NOT NULL,
          "username" text NOT NULL,
          "email" text NOT NULL,
          "displayName" text,
          "profileImageUrl" text,
          "createdAt" timestamp DEFAULT now() NOT NULL,
          CONSTRAINT "users_username_unique" UNIQUE("username"),
          CONSTRAINT "users_email_unique" UNIQUE("email")
        );
      `);

      await db.execute(`
        CREATE TABLE IF NOT EXISTS "ItsMyLife"."media_uploads" (
          "id" text PRIMARY KEY NOT NULL,
          "userId" text,
          "type" text NOT NULL,
          "url" text NOT NULL,
          "cloudinaryPublicId" text,
          "originalName" text,
          "fileSize" integer,
          "uploadedAt" timestamp DEFAULT now() NOT NULL,
          "metadata" jsonb
        );
      `);

      await db.execute(`
        CREATE TABLE IF NOT EXISTS "ItsMyLife"."life_goals" (
          "id" text PRIMARY KEY NOT NULL,
          "userId" text,
          "title" text NOT NULL,
          "description" text,
          "category" text NOT NULL,
          "targetValue" integer,
          "currentValue" integer DEFAULT 0 NOT NULL,
          "progress" integer DEFAULT 0 NOT NULL,
          "status" text DEFAULT 'active' NOT NULL,
          "createdAt" timestamp DEFAULT now() NOT NULL,
          "completedAt" timestamp
        );
      `);

      await db.execute(`
        CREATE TABLE IF NOT EXISTS "ItsMyLife"."activities" (
          "id" text PRIMARY KEY NOT NULL,
          "userId" text,
          "type" text NOT NULL,
          "title" text NOT NULL,
          "description" text,
          "metadata" jsonb,
          "createdAt" timestamp DEFAULT now() NOT NULL
        );
      `);

      return {
        tablesCreated: ["users", "media_uploads", "life_goals", "activities"],
        schema: "ItsMyLife"
      };
    } catch (error) {
      console.error("Database setup error:", error);
      throw error;
    }
  }

  async getUser(id: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
    return result[0];
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.username, username)).limit(1);
    return result[0];
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const result = await db.insert(users).values(insertUser).returning();
    return result[0];
  }

  async getDashboardStats() {
    const now = new Date();
    const thisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    
    const [mediaCount] = await db.select({ count: count() }).from(mediaUploads)
      .where(gte(mediaUploads.uploadedAt, thisMonth));
    
    const [completedGoalsCount] = await db.select({ count: count() }).from(lifeGoals)
      .where(isNotNull(lifeGoals.completedAt));
    
    const [activeProjectsCount] = await db.select({ count: count() }).from(lifeGoals)
      .where(isNull(lifeGoals.completedAt));

    return {
      mediaUploads: mediaCount?.count || 0,
      goalsCompleted: completedGoalsCount?.count || 0,
      activeProjects: activeProjectsCount?.count || 0,
      moodScore: 8.4 // Could be calculated from mood tracking data
    };
  }

  async getRecentMediaUploads(limit = 10): Promise<MediaUpload[]> {
    return await db.select().from(mediaUploads)
      .orderBy(desc(mediaUploads.uploadedAt))
      .limit(limit);
  }

  async createMediaUpload(insertUpload: InsertMediaUpload): Promise<MediaUpload> {
    const result = await db.insert(mediaUploads).values({
      ...insertUpload,
      title: insertUpload.title || null,
      description: insertUpload.description || null,
    }).returning();
    return result[0];
  }

  async getLifeGoals(): Promise<LifeGoal[]> {
    return await db.select().from(lifeGoals)
      .orderBy(desc(lifeGoals.createdAt));
  }

  async createLifeGoal(insertGoal: InsertLifeGoal): Promise<LifeGoal> {
    const result = await db.insert(lifeGoals).values({
      ...insertGoal,
      description: insertGoal.description || null,
      targetValue: insertGoal.targetValue || null,
    }).returning();
    return result[0];
  }

  async updateGoalProgress(id: string, progress: number, currentValue?: number): Promise<LifeGoal> {
    const updateData: any = {
      progress,
      completedAt: progress >= 100 ? new Date() : null
    };
    
    if (currentValue !== undefined) {
      updateData.currentValue = currentValue;
    }

    const result = await db.update(lifeGoals)
      .set(updateData)
      .where(eq(lifeGoals.id, id))
      .returning();
    
    if (!result[0]) {
      throw new Error("Goal not found");
    }
    
    return result[0];
  }

  async getRecentActivities(limit = 10): Promise<Activity[]> {
    return await db.select().from(activities)
      .orderBy(desc(activities.createdAt))
      .limit(limit);
  }

  async createActivity(insertActivity: InsertActivity): Promise<Activity> {
    const result = await db.insert(activities).values(insertActivity).returning();
    return result[0];
  }
}

// Initialize storage - test database connection
async function initializeStorage(): Promise<IStorage> {
  try {
    const postgresStorage = new PostgreSQLStorage();
    // Test the connection with a simple query
    await postgresStorage.getDashboardStats();
    console.log("✅ PostgreSQL connection established successfully");
    return postgresStorage;
  } catch (error) {
    console.warn("⚠️ PostgreSQL connection failed, using memory storage:", error?.message || error);
    console.log("📝 Using in-memory storage (data will not persist)");
    return new MemStorage();
  }
}

// Initialize storage asynchronously
let storage: IStorage = new MemStorage(); // Default fallback

initializeStorage().then((initializedStorage) => {
  storage = initializedStorage;
}).catch((error) => {
  console.error("Failed to initialize storage:", error);
});

export { storage };
