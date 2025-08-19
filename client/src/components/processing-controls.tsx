import { useState } from "react";
import { Play, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import type { Video } from "@shared/schema";

interface ProcessingControlsProps {
  video: Video;
  onProcessingStarted: (video: Video) => void;
}

export default function ProcessingControls({ video, onProcessingStarted }: ProcessingControlsProps) {
  const [qualitySetting, setQualitySetting] = useState("high");
  const [targetResolution, setTargetResolution] = useState("3840x2160");
  const [targetFrameRate, setTargetFrameRate] = useState(60);
  const [frameInterpolation, setFrameInterpolation] = useState(true);
  const { toast } = useToast();

  const startProcessingMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", `/api/videos/${video.id}/process`, {
        qualitySetting,
        targetResolution,
        targetFrameRate,
        frameInterpolation,
      });
      return response.json();
    },
    onSuccess: () => {
      onProcessingStarted({
        ...video,
        status: "processing",
        qualitySetting,
        targetResolution,
        targetFrameRate,
        frameInterpolation,
        progressPercentage: 0,
      });
      toast({
        title: "Processing started",
        description: `Enhancing to ${targetFrameRate}fps and ${targetResolution === "3840x2160" ? "4K" : "1440p"} resolution. This may take several minutes.`,
      });
    },
    onError: (error) => {
      toast({
        title: "Failed to start processing",
        description: error.message || "Unable to start video processing. Please try again.",
        variant: "destructive",
      });
    },
  });

  return (
    <div className="adobe-panel p-8">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        <div>
          <h3 className="text-xl font-medium text-foreground mb-3 tracking-tight">Enhancement Pipeline</h3>
          <p className="text-muted-foreground mb-4">Configure video upscaling and frame rate enhancement</p>
          <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-surface border border-border text-foreground text-sm rounded-full">
            <div className="w-2 h-2 bg-success rounded-full animate-pulse"></div>
            <span className="font-medium">AI Frame Interpolation</span>
          </div>
        </div>

        {/* Settings Panel */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="min-w-0">
            <label className="block text-sm font-medium text-foreground mb-3">
              Quality Preset
            </label>
            <Select value={qualitySetting} onValueChange={setQualitySetting}>
              <SelectTrigger className="w-full" data-testid="quality-setting-select">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="standard">Standard (Fast)</SelectItem>
                <SelectItem value="high">High Quality (Recommended)</SelectItem>
                <SelectItem value="maximum">Maximum (Slow)</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div className="min-w-0">
            <label className="block text-sm font-medium text-foreground mb-3">
              Output Resolution
            </label>
            <Select value={targetResolution} onValueChange={setTargetResolution}>
              <SelectTrigger className="w-full" data-testid="target-resolution-select">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="3840x2160">4K (3840×2160)</SelectItem>
                <SelectItem value="2560x1440">1440p (2560×1440)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="min-w-0">
            <label className="block text-sm font-medium text-foreground mb-3">
              Target Frame Rate
            </label>
            <Select value={targetFrameRate.toString()} onValueChange={(value) => setTargetFrameRate(parseInt(value))}>
              <SelectTrigger className="w-full" data-testid="target-framerate-select">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="30">30 FPS</SelectItem>
                <SelectItem value="60">60 FPS (Smooth)</SelectItem>
                <SelectItem value="120">120 FPS (Ultra Smooth)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {/* Processing Controls */}
      <div className="mt-8 flex flex-col sm:flex-row gap-4">
        <Button 
          className="adobe-button-primary border-0 text-white font-medium px-8 py-3 text-sm flex-1 sm:flex-initial"
          onClick={() => startProcessingMutation.mutate()}
          disabled={startProcessingMutation.isPending}
          data-testid="start-enhancement-button"
        >
          <Play className="mr-2 h-4 w-4" />
          {startProcessingMutation.isPending ? "Initializing..." : "Begin Enhancement"}
        </Button>
        
        <Button 
          variant="outline" 
          className="border-gray-300 text-gray-700 hover:bg-gray-50"
          data-testid="advanced-settings-button"
        >
          <Settings className="mr-2 h-4 w-4" />
          Advanced Settings
        </Button>
      </div>
    </div>
  );
}
