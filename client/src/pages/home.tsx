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
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <UploadZone onVideoUploaded={setCurrentVideo} />
        
        {currentVideo && (
          <>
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
          </>
        )}
      </main>
      
      <Footer />
    </div>
  );
}
