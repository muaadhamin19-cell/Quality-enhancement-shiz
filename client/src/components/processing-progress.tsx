import { useEffect } from "react";
import { X } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import type { Video } from "@shared/schema";

interface ProcessingProgressProps {
  video: Video;
  onVideoUpdate: (video: Video) => void;
}

export default function ProcessingProgress({ video, onVideoUpdate }: ProcessingProgressProps) {
  // Poll for video updates during processing
  const { data: updatedVideo } = useQuery({
    queryKey: ['/api/videos', video.id],
    refetchInterval: 2000, // Poll every 2 seconds
    enabled: video.status === "processing",
  });

  useEffect(() => {
    if (updatedVideo && typeof updatedVideo === 'object' && 'id' in updatedVideo && updatedVideo.id === video.id) {
      onVideoUpdate(updatedVideo as Video);
    }
  }, [updatedVideo, video.id, onVideoUpdate]);

  const progress = video.progressPercentage || 0;
  const stats = video.processingStats as any || {};

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 mb-8">
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 rounded-full mb-4">
          <svg 
            className="w-8 h-8 text-primary animate-pulse" 
            fill="none" 
            stroke="currentColor" 
            viewBox="0 0 24 24"
          >
            <path 
              strokeLinecap="round" 
              strokeLinejoin="round" 
              strokeWidth={2} 
              d="M7 4V2a1 1 0 011-1h8a1 1 0 011 1v2m0 0v2a1 1 0 01-1 1H8a1 1 0 01-1-1V4m0 0H5a2 2 0 00-2 2v10a2 2 0 002 2h14a2 2 0 002-2V6a2 2 0 00-2-2h-2" 
            />
          </svg>
        </div>
        <h3 className="text-xl font-semibold text-gray-900 mb-2">Enhancing Your Video</h3>
        <p className="text-gray-600">AI is analyzing and upscaling your video to 4K quality</p>
      </div>

      {/* Progress Bar */}
      <div className="mb-8">
        <div className="flex justify-between text-sm font-medium text-gray-700 mb-2">
          <span>Processing Progress</span>
          <span data-testid="processing-progress-text">{progress}%</span>
        </div>
        <Progress 
          value={progress} 
          className="h-3"
          data-testid="processing-progress-bar"
        />
        <div 
          className="bg-gradient-to-r from-primary to-blue-600 h-3 rounded-full transition-all duration-1000"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Processing Stats */}
      <div className="grid md:grid-cols-4 gap-6">
        <div className="text-center">
          <div className="text-2xl font-bold text-gray-900" data-testid="frames-processed">
            {stats.framesProcessed?.toLocaleString() || '0'}
          </div>
          <div className="text-sm text-gray-600">Frames Processed</div>
        </div>
        
        <div className="text-center">
          <div className="text-2xl font-bold text-gray-900" data-testid="time-elapsed">
            {formatTime(stats.timeElapsed || 0)}
          </div>
          <div className="text-sm text-gray-600">Time Elapsed</div>
        </div>
        
        <div className="text-center">
          <div className="text-2xl font-bold text-gray-900" data-testid="time-remaining">
            {formatTime(stats.timeRemaining || 0)}
          </div>
          <div className="text-sm text-gray-600">Est. Remaining</div>
        </div>
        
        <div className="text-center">
          <div className="text-2xl font-bold text-gray-900" data-testid="processing-speed">
            {stats.processingSpeed || '0'}
          </div>
          <div className="text-sm text-gray-600">FPS Processing</div>
        </div>
      </div>

      {/* Cancel Button */}
      <div className="text-center mt-8">
        <Button 
          variant="ghost" 
          className="text-gray-500 hover:text-red-600"
          data-testid="cancel-processing-button"
        >
          <X className="mr-2 h-4 w-4" />
          Cancel Processing
        </Button>
      </div>
    </div>
  );
}
