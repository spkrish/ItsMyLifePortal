import { 
  type User, 
  type InsertUser, 
  type MediaUpload, 
  type InsertMediaUpload,
  type LifeGoal,
  type InsertLifeGoal,
  type Activity,
  type InsertActivity
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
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

export const storage = new MemStorage();
