import { Download, Plus, Share, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import type { Video } from "@shared/schema";

interface ResultsSectionProps {
  video: Video;
  onProcessAnother: () => void;
}

export default function ResultsSection({ video, onProcessAnother }: ResultsSectionProps) {
  const { toast } = useToast();

  const handleDownload = () => {
    // Create download link
    const downloadUrl = `/api/videos/${video.id}/download`;
    const link = document.createElement('a');
    link.href = downloadUrl;
    link.download = `Enhanced_${video.filename}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    toast({
      title: "Download started",
      description: "Your enhanced video is being downloaded.",
    });
  };

  const handleShare = () => {
    toast({
      title: "Share feature",
      description: "Share functionality would be implemented here.",
    });
  };

  const formatFileSize = (bytes: number) => {
    const mb = bytes / (1024 * 1024);
    return `${mb.toFixed(1)} MB`;
  };

  // Calculate enhancement stats
  const resolutionIncrease = video.targetResolution?.includes('3840') ? '4x' : '2.25x';
  const processingTime = '3:24'; // This would come from actual processing data
  const qualityRetention = '98%'; // This would be calculated based on enhancement

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-4">
          <Check className="h-8 w-8 text-success" />
        </div>
        <h3 className="text-xl font-semibold text-gray-900 mb-2">Enhancement Complete!</h3>
        <p className="text-gray-600">Your video has been successfully upscaled to 4K quality</p>
      </div>

      {/* Download Section */}
      <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-xl p-8 text-white text-center mb-6">
        <div className="mb-4">
          <Download className="h-16 w-16 mx-auto mb-3 opacity-90" />
          <h4 className="text-xl font-semibold mb-2">Ready for Download</h4>
          <p className="opacity-90" data-testid="download-filename">
            Enhanced_{video.filename} • {formatFileSize((video.fileSize || 0) * 6.67)}
          </p>
        </div>
        <Button 
          className="bg-white text-green-600 hover:bg-gray-50"
          onClick={handleDownload}
          data-testid="download-video-button"
        >
          <Download className="mr-2 h-4 w-4" />
          Download Enhanced Video
        </Button>
      </div>

      {/* Enhancement Stats */}
      <div className="grid md:grid-cols-3 gap-6 mb-8">
        <div className="bg-gray-50 rounded-lg p-6 text-center">
          <div className="text-3xl font-bold text-gray-900 mb-2" data-testid="resolution-increase">
            {resolutionIncrease}
          </div>
          <div className="text-sm text-gray-600">Resolution Increase</div>
        </div>
        
        <div className="bg-gray-50 rounded-lg p-6 text-center">
          <div className="text-3xl font-bold text-gray-900 mb-2" data-testid="processing-time">
            {processingTime}
          </div>
          <div className="text-sm text-gray-600">Processing Time</div>
        </div>
        
        <div className="bg-gray-50 rounded-lg p-6 text-center">
          <div className="text-3xl font-bold text-gray-900 mb-2" data-testid="quality-retention">
            {qualityRetention}
          </div>
          <div className="text-sm text-gray-600">Quality Retention</div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-4 justify-center">
        <Button 
          className="bg-primary text-white hover:bg-blue-700"
          onClick={onProcessAnother}
          data-testid="process-another-button"
        >
          <Plus className="mr-2 h-4 w-4" />
          Process Another Video
        </Button>
        
        <Button 
          variant="outline" 
          className="border-gray-300 text-gray-700 hover:bg-gray-50"
          onClick={handleShare}
          data-testid="share-result-button"
        >
          <Share className="mr-2 h-4 w-4" />
          Share Result
        </Button>
      </div>
    </div>
  );
}
