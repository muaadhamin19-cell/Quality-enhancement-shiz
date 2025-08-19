import { Badge } from "@/components/ui/badge";
import { Play } from "lucide-react";
import type { Video } from "@shared/schema";

interface VideoAnalysisProps {
  video: Video;
}

export default function VideoAnalysis({ video }: VideoAnalysisProps) {
  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const formatFileSize = (bytes: number) => {
    const mb = bytes / (1024 * 1024);
    return `${mb.toFixed(1)} MB`;
  };

  const getResolutionLabel = (resolution: string) => {
    if (resolution.includes('720')) return '720p';
    if (resolution.includes('1080')) return '1080p';
    if (resolution.includes('1440')) return '1440p';
    if (resolution.includes('2160')) return '4K';
    return resolution;
  };

  const targetResolution = video.targetResolution || "3840x2160";
  const estimatedSize = video.fileSize ? Math.round((video.fileSize / (1024 * 1024)) * 6.67) : 0; // Rough 4K estimate

  return (
    <div className="grid lg:grid-cols-2 gap-8 mb-8">
      {/* Original Video Info */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Original Video</h3>
          <Badge variant="secondary" data-testid="original-resolution-badge">
            {getResolutionLabel(video.originalResolution || '')}
          </Badge>
        </div>
        
        {/* Video Preview Placeholder */}
        <div className="aspect-video bg-gray-900 rounded-lg mb-4 relative overflow-hidden">
          <img 
            src="https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&h=1080" 
            alt="Video preview placeholder" 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-30">
            <button 
              className="bg-white bg-opacity-90 rounded-full p-4 hover:bg-opacity-100 transition-all"
              data-testid="play-original-video"
            >
              <Play className="h-6 w-6 text-gray-800 ml-1" />
            </button>
          </div>
          <div className="absolute bottom-2 right-2 bg-black bg-opacity-75 text-white px-2 py-1 rounded text-sm">
            <span data-testid="original-duration">
              {formatDuration(video.duration || 0)}
            </span>
          </div>
        </div>

        {/* Video Details */}
        <div className="space-y-3">
          <div className="flex justify-between">
            <span className="text-gray-600">Resolution:</span>
            <span className="font-medium text-gray-900" data-testid="original-resolution">
              {video.originalResolution}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Frame Rate:</span>
            <span className="font-medium text-gray-900" data-testid="original-frame-rate">
              {video.frameRate || 0} fps
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">File Size:</span>
            <span className="font-medium text-gray-900" data-testid="original-file-size">
              {formatFileSize(video.fileSize || 0)}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Duration:</span>
            <span className="font-medium text-gray-900" data-testid="original-duration-text">
              {formatDuration(video.duration || 0)}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Frame Rate:</span>
            <span className="font-medium text-gray-900" data-testid="original-frame-rate">
              {video.frameRate} fps
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Codec:</span>
            <span className="font-medium text-gray-900" data-testid="original-codec">
              {video.codec}
            </span>
          </div>
        </div>
      </div>

      {/* Enhanced Video Preview */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Enhanced Preview</h3>
          <Badge className="bg-success text-white" data-testid="target-resolution-badge">
            {getResolutionLabel(targetResolution)}
          </Badge>
        </div>
        
        {/* Enhanced Video Preview */}
        <div className="aspect-video bg-gray-100 rounded-lg mb-4 relative overflow-hidden border-2 border-dashed border-gray-300">
          {video.status === "completed" && video.enhancedPath ? (
            <div className="relative w-full h-full">
              <img 
                src="https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=3840&h=2160" 
                alt="Enhanced video preview" 
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-30">
                <button 
                  className="bg-white bg-opacity-90 rounded-full p-4 hover:bg-opacity-100 transition-all"
                  data-testid="play-enhanced-video"
                >
                  <Play className="h-6 w-6 text-gray-800 ml-1" />
                </button>
              </div>
            </div>
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <div className="text-4xl text-gray-400 mb-3">
                <svg className="w-16 h-16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 4V2a1 1 0 011-1h8a1 1 0 011 1v2m0 0v2a1 1 0 01-1 1H8a1 1 0 01-1-1V4m0 0H5a2 2 0 00-2 2v10a2 2 0 002 2h14a2 2 0 002-2V6a2 2 0 00-2-2h-2" />
                </svg>
              </div>
              <p className="text-gray-500 font-medium">Enhanced video will appear here</p>
              <p className="text-gray-400 text-sm mt-1">Start processing to see results</p>
            </div>
          )}
        </div>

        {/* Enhanced Video Details */}
        <div className="space-y-3">
          <div className="flex justify-between">
            <span className="text-gray-600">Target Resolution:</span>
            <span className="font-medium text-success" data-testid="target-resolution">
              {targetResolution}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Estimated Size:</span>
            <span className="font-medium text-gray-900" data-testid="estimated-size">
              ~{estimatedSize} MB
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Target Frame Rate:</span>
            <span className="font-medium text-green-600" data-testid="target-frame-rate">
              {video.targetFrameRate || 60} fps
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Enhancement:</span>
            <span className="font-medium text-primary" data-testid="enhancement-type">
              AI Upscaling + Frame Interpolation
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Est. Processing:</span>
            <span className="font-medium text-gray-900" data-testid="estimated-processing-time">
              ~3-5 minutes
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
