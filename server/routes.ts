import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertVideoSchema, updateVideoSchema, ProcessingStatus } from "@shared/schema";
import multer from "multer";
import path from "path";
import fs from "fs";
import { spawn } from "child_process";

// Configure multer for file uploads
const uploadDir = "uploads";
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const upload = multer({
  dest: uploadDir,
  limits: {
    fileSize: 2 * 1024 * 1024 * 1024, // 2GB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedMimes = ['video/mp4', 'video/avi', 'video/quicktime', 'video/x-msvideo'];
    if (allowedMimes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only MP4, AVI, and MOV files are allowed.'));
    }
  },
});

// Helper function to get video metadata using ffprobe
async function getVideoMetadata(filePath: string): Promise<any> {
  return new Promise((resolve, reject) => {
    const ffprobe = spawn('ffprobe', [
      '-v', 'quiet',
      '-print_format', 'json',
      '-show_format',
      '-show_streams',
      filePath
    ]);

    let stdout = '';
    let stderr = '';

    ffprobe.stdout.on('data', (data) => {
      stdout += data.toString();
    });

    ffprobe.stderr.on('data', (data) => {
      stderr += data.toString();
    });

    ffprobe.on('close', (code) => {
      if (code === 0) {
        try {
          const metadata = JSON.parse(stdout);
          resolve(metadata);
        } catch (e) {
          reject(new Error('Failed to parse video metadata'));
        }
      } else {
        reject(new Error(`ffprobe failed: ${stderr}`));
      }
    });
  });
}

// Helper function to upscale video using ffmpeg
async function upscaleVideo(inputPath: string, outputPath: string, targetResolution: string, qualitySetting: string, videoId: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const scaleFilter = targetResolution === "3840x2160" ? "scale=3840:2160" : "scale=2560:1440";
    
    // Quality settings
    const qualityParams = {
      standard: ['-crf', '23', '-preset', 'fast'],
      high: ['-crf', '20', '-preset', 'medium'],
      maximum: ['-crf', '18', '-preset', 'slow']
    };

    const ffmpeg = spawn('ffmpeg', [
      '-i', inputPath,
      '-vf', scaleFilter,
      '-c:v', 'libx264',
      ...qualityParams[qualitySetting as keyof typeof qualityParams] || qualityParams.high,
      '-c:a', 'aac',
      '-progress', '-',
      '-y',
      outputPath
    ]);

    let stderr = '';

    ffmpeg.stderr.on('data', (data) => {
      stderr += data.toString();
      
      // Parse progress from stderr
      const progressMatch = stderr.match(/time=(\d+):(\d+):(\d+\.\d+)/);
      if (progressMatch) {
        const hours = parseInt(progressMatch[1]);
        const minutes = parseInt(progressMatch[2]);
        const seconds = parseFloat(progressMatch[3]);
        const currentTime = hours * 3600 + minutes * 60 + seconds;
        
        // Update progress in storage (simplified - in real app you'd get total duration)
        storage.getVideo(videoId).then(video => {
          if (video && video.duration) {
            const progress = Math.min(Math.round((currentTime / video.duration) * 100), 99);
            storage.updateVideo(videoId, { 
              progressPercentage: progress,
              processingStats: {
                framesProcessed: Math.round(currentTime * (video.frameRate || 30)),
                timeElapsed: Math.round(currentTime),
                timeRemaining: Math.round(video.duration - currentTime),
                processingSpeed: video.frameRate || 30
              }
            });
          }
        });
      }
    });

    ffmpeg.on('close', (code) => {
      if (code === 0) {
        // Mark as completed
        storage.updateVideo(videoId, { 
          status: ProcessingStatus.COMPLETED,
          progressPercentage: 100,
          enhancedPath: outputPath
        });
        resolve();
      } else {
        storage.updateVideo(videoId, { status: ProcessingStatus.FAILED });
        reject(new Error(`ffmpeg failed with code ${code}: ${stderr}`));
      }
    });
  });
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Upload video endpoint
  app.post('/api/videos/upload', upload.single('video'), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: 'No video file provided' });
      }

      // Get video metadata
      const metadata = await getVideoMetadata(req.file.path);
      const videoStream = metadata.streams.find((s: any) => s.codec_type === 'video');
      
      if (!videoStream) {
        return res.status(400).json({ message: 'Invalid video file' });
      }

      // Create video record
      const videoData = {
        filename: req.file.originalname,
        originalPath: req.file.path,
        enhancedPath: null,
        originalResolution: `${videoStream.width}x${videoStream.height}`,
        targetResolution: "3840x2160",
        fileSize: req.file.size,
        duration: Math.round(parseFloat(metadata.format.duration)),
        frameRate: Math.round(eval(videoStream.r_frame_rate)),
        codec: videoStream.codec_name,
        qualitySetting: "high",
        progressPercentage: 0,
        processingStats: null,
        status: ProcessingStatus.UPLOADED,
      };

      const video = await storage.createVideo(videoData);
      res.json(video);
    } catch (error) {
      console.error('Upload error:', error);
      res.status(500).json({ message: 'Failed to upload video' });
    }
  });

  // Get video by ID
  app.get('/api/videos/:id', async (req, res) => {
    try {
      const video = await storage.getVideo(req.params.id);
      if (!video) {
        return res.status(404).json({ message: 'Video not found' });
      }
      res.json(video);
    } catch (error) {
      res.status(500).json({ message: 'Failed to get video' });
    }
  });

  // Start processing video
  app.post('/api/videos/:id/process', async (req, res) => {
    try {
      const { qualitySetting, targetResolution } = req.body;
      const video = await storage.getVideo(req.params.id);
      
      if (!video) {
        return res.status(404).json({ message: 'Video not found' });
      }

      if (video.status !== ProcessingStatus.UPLOADED) {
        return res.status(400).json({ message: 'Video is not ready for processing' });
      }

      // Update status to processing
      await storage.updateVideo(req.params.id, {
        status: ProcessingStatus.PROCESSING,
        qualitySetting: qualitySetting || 'high',
        targetResolution: targetResolution || '3840x2160',
        progressPercentage: 0,
      });

      // Start processing in background
      const outputPath = path.join(uploadDir, `enhanced_${video.id}.mp4`);
      upscaleVideo(video.originalPath, outputPath, targetResolution || '3840x2160', qualitySetting || 'high', video.id)
        .catch(error => {
          console.error('Processing error:', error);
        });

      res.json({ message: 'Processing started' });
    } catch (error) {
      console.error('Process start error:', error);
      res.status(500).json({ message: 'Failed to start processing' });
    }
  });

  // Download enhanced video
  app.get('/api/videos/:id/download', async (req, res) => {
    try {
      const video = await storage.getVideo(req.params.id);
      
      if (!video || !video.enhancedPath || video.status !== ProcessingStatus.COMPLETED) {
        return res.status(404).json({ message: 'Enhanced video not available' });
      }

      if (!fs.existsSync(video.enhancedPath)) {
        return res.status(404).json({ message: 'Enhanced video file not found' });
      }

      const filename = `Enhanced_${video.filename}`;
      res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
      res.setHeader('Content-Type', 'video/mp4');
      
      const fileStream = fs.createReadStream(video.enhancedPath);
      fileStream.pipe(res);
    } catch (error) {
      console.error('Download error:', error);
      res.status(500).json({ message: 'Failed to download video' });
    }
  });

  // Get all videos
  app.get('/api/videos', async (req, res) => {
    try {
      const videos = await storage.getAllVideos();
      res.json(videos);
    } catch (error) {
      res.status(500).json({ message: 'Failed to get videos' });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
