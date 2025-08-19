import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const videos = pgTable("videos", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  filename: text("filename").notNull(),
  originalPath: text("original_path").notNull(),
  enhancedPath: text("enhanced_path"),
  status: text("status").notNull().default("uploaded"), // uploaded, processing, completed, failed
  originalResolution: text("original_resolution"),
  targetResolution: text("target_resolution").default("3840x2160"),
  fileSize: integer("file_size"),
  duration: integer("duration"), // in seconds
  frameRate: integer("frame_rate"),
  codec: text("codec"),
  qualitySetting: text("quality_setting").default("high"), // standard, high, maximum
  progressPercentage: integer("progress_percentage").default(0),
  processingStats: jsonb("processing_stats"), // frames processed, time elapsed, etc.
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertVideoSchema = createInsertSchema(videos).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const updateVideoSchema = insertVideoSchema.partial();

export type InsertVideo = z.infer<typeof insertVideoSchema>;
export type UpdateVideo = z.infer<typeof updateVideoSchema>;
export type Video = typeof videos.$inferSelect;

// Processing status enum
export const ProcessingStatus = {
  UPLOADED: "uploaded",
  PROCESSING: "processing", 
  COMPLETED: "completed",
  FAILED: "failed",
} as const;

export type ProcessingStatusType = typeof ProcessingStatus[keyof typeof ProcessingStatus];
