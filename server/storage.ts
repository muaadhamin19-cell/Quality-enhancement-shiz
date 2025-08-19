import { type Video, type InsertVideo, type UpdateVideo } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  createVideo(video: InsertVideo): Promise<Video>;
  getVideo(id: string): Promise<Video | undefined>;
  updateVideo(id: string, updates: UpdateVideo): Promise<Video | undefined>;
  getAllVideos(): Promise<Video[]>;
  deleteVideo(id: string): Promise<boolean>;
}

export class MemStorage implements IStorage {
  private videos: Map<string, Video>;

  constructor() {
    this.videos = new Map();
  }

  async createVideo(insertVideo: InsertVideo): Promise<Video> {
    const id = randomUUID();
    const now = new Date();
    const video: Video = {
      ...insertVideo,
      id,
      createdAt: now,
      updatedAt: now,
    };
    this.videos.set(id, video);
    return video;
  }

  async getVideo(id: string): Promise<Video | undefined> {
    return this.videos.get(id);
  }

  async updateVideo(id: string, updates: UpdateVideo): Promise<Video | undefined> {
    const existingVideo = this.videos.get(id);
    if (!existingVideo) {
      return undefined;
    }

    const updatedVideo: Video = {
      ...existingVideo,
      ...updates,
      updatedAt: new Date(),
    };

    this.videos.set(id, updatedVideo);
    return updatedVideo;
  }

  async getAllVideos(): Promise<Video[]> {
    return Array.from(this.videos.values());
  }

  async deleteVideo(id: string): Promise<boolean> {
    return this.videos.delete(id);
  }
}

export const storage = new MemStorage();
