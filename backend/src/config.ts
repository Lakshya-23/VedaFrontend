import dns from "dns";
import dotenv from "dotenv";
import mongoose from "mongoose";
import Redis from "ioredis";

// Set DNS servers 
dns.setServers(["1.1.1.1", "1.0.0.1"]);

dotenv.config();

// Environment Variables 
export const PORT = parseInt(process.env.PORT || "5000", 10);
export const MONGODB_URI = process.env.MONGODB_URI || "";
export const REDIS_URL = process.env.REDIS_URL || "";
export const GEMINI_API_KEY = process.env.GEMINI_API_KEY || "";
export const FRONTEND_URL = process.env.FRONTEND_URL || "http://localhost:3000";

// MongoDB 
export const connectDB = async (): Promise<void> => {
  try {
    await mongoose.connect(MONGODB_URI, {
      family: 4, 
      serverSelectionTimeoutMS: 5000,
    });
    console.log(" MongoDB connected");
  } catch (err) {
    console.error("MongoDB connection error:", err);
    process.exit(1);
  }
};

// Redis (ioredis for BullMQ)
export const createRedisConnection = () =>
  new Redis(REDIS_URL, { maxRetriesPerRequest: null });
