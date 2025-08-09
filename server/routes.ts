import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import cors from "cors";
import { v2 as cloudinary } from "cloudinary";
import path from "path";

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME || process.env.VITE_CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY || process.env.VITE_CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET || process.env.VITE_CLOUDINARY_API_SECRET,
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Enable CORS for all routes
  app.use(cors({
    origin: true,
    credentials: true
  }));

  // Sample API route
  app.get("/api/hello", (req, res) => {
    res.json({
      message: "Hello from Its My Life backend!",
      timestamp: new Date().toISOString(),
      status: "connected",
      portal: "Its My Life"
    });
  });

  // Serve frontend demo page
  app.get("/demo", (req, res) => {
    res.sendFile(path.join(process.cwd(), 'frontend', 'index.html'));
  });

  // Database connection test endpoint
  app.get("/api/db-status", async (req, res) => {
    try {
      const stats = await storage.getDashboardStats();
      res.json({
        status: "connected",
        database: "PostgreSQL",
        schema: "ItsMyLife",
        connection: "SUCCESS",
        message: "Database connection established",
        sampleQuery: stats
      });
    } catch (error) {
      res.status(500).json({
        status: "error",
        database: "PostgreSQL",
        schema: "ItsMyLife", 
        connection: "FAILED",
        message: error?.message || "Database connection failed",
        fallback: "Using in-memory storage"
      });
    }
  });

  // Database setup endpoint to create tables
  app.post("/api/db-setup", async (req, res) => {
    try {
      const setupResult = await storage.setupDatabase();
      res.json({
        status: "success",
        message: "Database tables created successfully",
        details: setupResult
      });
    } catch (error) {
      res.status(500).json({
        status: "error", 
        message: error?.message || "Failed to setup database",
        error: error
      });
    }
  });

  // Get dashboard stats
  app.get("/api/stats", async (req, res) => {
    try {
      const stats = await storage.getDashboardStats();
      res.json(stats);
    } catch (error) {
      console.error("Error fetching stats:", error);
      res.status(500).json({ error: "Failed to fetch dashboard statistics" });
    }
  });

  // Get recent media uploads
  app.get("/api/media/recent", async (req, res) => {
    try {
      const media = await storage.getRecentMediaUploads();
      res.json(media);
    } catch (error) {
      console.error("Error fetching media:", error);
      res.status(500).json({ error: "Failed to fetch recent media" });
    }
  });

  // Get life goals
  app.get("/api/goals", async (req, res) => {
    try {
      const goals = await storage.getLifeGoals();
      res.json(goals);
    } catch (error) {
      console.error("Error fetching goals:", error);
      res.status(500).json({ error: "Failed to fetch life goals" });
    }
  });

  // Get recent activities
  app.get("/api/activities/recent", async (req, res) => {
    try {
      const activities = await storage.getRecentActivities();
      res.json(activities);
    } catch (error) {
      console.error("Error fetching activities:", error);
      res.status(500).json({ error: "Failed to fetch recent activities" });
    }
  });

  // Upload media to Cloudinary
  app.post("/api/media/upload", async (req, res) => {
    try {
      const { imageData, title, description } = req.body;
      
      if (!imageData) {
        return res.status(400).json({ error: "No image data provided" });
      }

      // Upload to Cloudinary
      const uploadResult = await cloudinary.uploader.upload(imageData, {
        folder: "its-my-life",
        resource_type: "auto"
      });

      // Save to database
      const mediaUpload = await storage.createMediaUpload({
        cloudinaryUrl: uploadResult.secure_url,
        cloudinaryPublicId: uploadResult.public_id,
        title: title || "",
        description: description || ""
      });

      // Create activity record
      await storage.createActivity({
        type: "media_upload",
        description: `Uploaded new photo: ${title || "Untitled"}`
      });

      res.json({
        success: true,
        media: mediaUpload,
        cloudinaryUrl: uploadResult.secure_url
      });
    } catch (error) {
      console.error("Error uploading media:", error);
      res.status(500).json({ error: "Failed to upload media" });
    }
  });

  // Create new life goal
  app.post("/api/goals", async (req, res) => {
    try {
      const goalData = req.body;
      const goal = await storage.createLifeGoal(goalData);
      
      await storage.createActivity({
        type: "goal_created",
        description: `Created new goal: ${goal.title}`
      });

      res.json(goal);
    } catch (error) {
      console.error("Error creating goal:", error);
      res.status(500).json({ error: "Failed to create life goal" });
    }
  });

  // Update goal progress
  app.patch("/api/goals/:id/progress", async (req, res) => {
    try {
      const { id } = req.params;
      const { progress, currentValue } = req.body;
      
      const updatedGoal = await storage.updateGoalProgress(id, progress, currentValue);
      
      if (progress >= 100) {
        await storage.createActivity({
          type: "goal_complete",
          description: `Completed goal: ${updatedGoal.title}`
        });
      }

      res.json(updatedGoal);
    } catch (error) {
      console.error("Error updating goal progress:", error);
      res.status(500).json({ error: "Failed to update goal progress" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
