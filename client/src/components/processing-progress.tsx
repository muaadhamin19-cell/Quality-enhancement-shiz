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
    <div className="adobe-panel p-8">
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-16 h-16 adobe-button-primary rounded-2xl mb-6">
          <div className="relative">
            <svg 
              className="w-8 h-8 text-white animate-spin" 
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24"
            >
              <path 
                strokeLinecap="round" 
                strokeLinejoin="round" 
                strokeWidth={2} 
                d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" 
              />
            </svg>
          </div>
        </div>
        <h3 className="text-2xl font-medium text-foreground mb-3 tracking-tight">Processing Enhancement</h3>
        <p className="text-muted-foreground">AI is analyzing and upscaling your video with frame interpolation</p>
      </div>

      {/* Progress Bar */}
      <div className="mb-8">
        <div className="flex justify-between text-sm font-medium text-foreground mb-4">
          <span>Enhancement Progress</span>
          <span data-testid="processing-progress-text" className="text-primary font-semibold">{progress}%</span>
        </div>
        <div className="adobe-progress-bar h-3 mb-2">
          <div 
            className="h-full bg-gradient-to-r from-primary to-accent rounded-full transition-all duration-1000 relative"
            style={{ width: `${progress}%` }}
          >
            <div className="absolute inset-0 bg-gradient-to-r from-transparent to-white/20 animate-pulse"></div>
          </div>
        </div>
        <div className="text-xs text-muted-foreground text-center">
          {progress < 25 ? 'Analyzing video structure...' : 
           progress < 50 ? 'Upscaling frames...' :
           progress < 75 ? 'Interpolating frames...' : 'Finalizing enhancement...'}
        </div>
      </div>

      {/* Processing Stats */}
      <div className="grid md:grid-cols-4 gap-6 mb-8">
        <div className="adobe-panel p-4 text-center">
          <div className="text-2xl font-semibold text-foreground mb-1" data-testid="frames-processed">
            {stats.framesProcessed?.toLocaleString() || '0'}
          </div>
          <div className="text-xs text-muted-foreground font-medium">Frames Processed</div>
        </div>
        
        <div className="adobe-panel p-4 text-center">
          <div className="text-2xl font-semibold text-foreground mb-1" data-testid="time-elapsed">
            {formatTime(stats.timeElapsed || 0)}
          </div>
          <div className="text-xs text-muted-foreground font-medium">Time Elapsed</div>
        </div>
        
        <div className="adobe-panel p-4 text-center">
          <div className="text-2xl font-semibold text-foreground mb-1" data-testid="time-remaining">
            {formatTime(stats.timeRemaining || 0)}
          </div>
          <div className="text-xs text-muted-foreground font-medium">Est. Remaining</div>
        </div>
        
        <div className="adobe-panel p-4 text-center">
          <div className="text-2xl font-semibold text-foreground mb-1" data-testid="processing-speed">
            {stats.processingSpeed || '0'}
          </div>
          <div className="text-xs text-muted-foreground font-medium">FPS Processing</div>
        </div>
      </div>

      {/* Cancel Button */}
      <div className="text-center">
        <Button 
          variant="ghost" 
          className="text-muted-foreground hover:text-destructive border border-border hover:border-destructive transition-colors"
          data-testid="cancel-processing-button"
        >
          <X className="mr-2 h-4 w-4" />
          Cancel Processing
        </Button>
      </div>
    </div>
  );
}
