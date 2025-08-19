import { useState } from "react";
import Header from "@/components/header";
import Footer from "@/components/footer";
import UploadZone from "@/components/upload-zone";
import VideoAnalysis from "@/components/video-analysis";
import ProcessingControls from "@/components/processing-controls";
import ProcessingProgress from "@/components/processing-progress";
import ResultsSection from "@/components/results-section";
import type { Video } from "@shared/schema";

export default function Home() {
  const [currentVideo, setCurrentVideo] = useState<Video | null>(null);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="max-w-7xl mx-auto px-6 lg:px-8 py-8 space-y-8">
        <div className="text-center py-8">
          <h1 className="text-4xl font-bold text-foreground mb-4 tracking-tight">
            Professional Video Enhancement
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Transform your videos with AI-powered upscaling and frame interpolation. 
            Achieve cinematic quality with professional-grade enhancement tools.
          </p>
        </div>
        
        <UploadZone onVideoUploaded={setCurrentVideo} />
        
        {currentVideo && (
          <div className="space-y-8">
            <VideoAnalysis video={currentVideo} />
            
            {currentVideo.status === "uploaded" && (
              <ProcessingControls 
                video={currentVideo} 
                onProcessingStarted={(updatedVideo) => setCurrentVideo(updatedVideo)}
              />
            )}
            
            {currentVideo.status === "processing" && (
              <ProcessingProgress 
                video={currentVideo} 
                onVideoUpdate={setCurrentVideo}
              />
            )}
            
            {currentVideo.status === "completed" && (
              <ResultsSection 
                video={currentVideo} 
                onProcessAnother={() => setCurrentVideo(null)}
              />
            )}
          </div>
        )}
      </main>
      
      <Footer />
    </div>
  );
}
