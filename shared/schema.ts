import { z } from "zod";

// Define video schema for in-memory storage
export const videoSchema = z.object({
  id: z.string(),
  filename: z.string(),
  originalPath: z.string(),
  enhancedPath: z.string().nullable(),
  status: z.string().default("uploaded"), // uploaded, processing, completed, failed
  originalResolution: z.string().nullable(),
  targetResolution: z.string().default("3840x2160"),
  fileSize: z.number().nullable(),
  duration: z.number().nullable(), // in seconds
  frameRate: z.number().nullable(),
  targetFrameRate: z.number().default(60), // target frame rate for interpolation
  codec: z.string().nullable(),
  qualitySetting: z.string().default("high"), // standard, high, maximum
  frameInterpolation: z.boolean().default(true), // enable frame interpolation for smoother video
  progressPercentage: z.number().default(0),
  processingStats: z.any().nullable(), // frames processed, time elapsed, etc.
  createdAt: z.date(),
  updatedAt: z.date().nullable(),
});

export const insertVideoSchema = videoSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const updateVideoSchema = insertVideoSchema.partial();

export type InsertVideo = z.infer<typeof insertVideoSchema>;
export type UpdateVideo = z.infer<typeof updateVideoSchema>;
export type Video = z.infer<typeof videoSchema>;

// Processing status enum
export const ProcessingStatus = {
  UPLOADED: "uploaded",
  PROCESSING: "processing", 
  COMPLETED: "completed",
  FAILED: "failed",
} as const;

export type ProcessingStatusType = typeof ProcessingStatus[keyof typeof ProcessingStatus];
