import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { CloudUpload, FolderOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import type { Video } from "@shared/schema";

interface UploadZoneProps {
  onVideoUploaded: (video: Video) => void;
}

export default function UploadZone({ onVideoUploaded }: UploadZoneProps) {
  const [uploadProgress, setUploadProgress] = useState(0);
  const { toast } = useToast();

  const uploadMutation = useMutation({
    mutationFn: async (file: File): Promise<Video> => {
      const formData = new FormData();
      formData.append('video', file);

      // Create XMLHttpRequest for upload progress tracking
      return new Promise((resolve, reject) => {
        const xhr = new XMLHttpRequest();

        xhr.upload.addEventListener('progress', (event) => {
          if (event.lengthComputable) {
            const progress = Math.round((event.loaded / event.total) * 100);
            setUploadProgress(progress);
          }
        });

        xhr.addEventListener('load', () => {
          if (xhr.status === 200) {
            try {
              const video = JSON.parse(xhr.responseText);
              resolve(video);
            } catch (e) {
              reject(new Error('Failed to parse response'));
            }
          } else {
            reject(new Error(`Upload failed with status ${xhr.status}`));
          }
        });

        xhr.addEventListener('error', () => {
          reject(new Error('Upload failed'));
        });

        xhr.open('POST', '/api/videos/upload');
        xhr.send(formData);
      });
    },
    onSuccess: (video) => {
      setUploadProgress(0);
      onVideoUploaded(video);
      toast({
        title: "Upload successful",
        description: "Your video has been uploaded and is ready for processing.",
      });
    },
    onError: (error) => {
      setUploadProgress(0);
      toast({
        title: "Upload failed",
        description: error.message || "Failed to upload video. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (file) {
      uploadMutation.mutate(file);
    }
  }, [uploadMutation]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'video/mp4': ['.mp4'],
      'video/avi': ['.avi'],
      'video/quicktime': ['.mov'],
    },
    maxFiles: 1,
    maxSize: 2 * 1024 * 1024 * 1024, // 2GB
  });

  const isUploading = uploadMutation.isPending;

  return (
    <div className="adobe-panel p-8">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-semibold text-foreground mb-3 tracking-tight">Import Media</h2>
        <p className="text-muted-foreground">
          Drag and drop your video files or browse to import. Supports MP4, AVI, MOV formats up to 2GB.
        </p>
      </div>

      <div
        {...getRootProps()}
        className={`adobe-upload-zone p-12 text-center cursor-pointer transition-all duration-300 relative z-10 ${
          isDragActive ? 'drag-active' : ''
        } ${isUploading ? 'pointer-events-none opacity-50' : ''}`}
        data-testid="upload-zone"
      >
        <input {...getInputProps()} />
        
        <div className="space-y-6 relative z-20">
          <div className="flex justify-center">
            <div className="p-4 rounded-2xl bg-surface border border-border">
              <CloudUpload className="h-12 w-12 text-primary mx-auto" />
            </div>
          </div>
          
          <div className="space-y-4">
            <div>
              <p className="text-lg font-medium text-foreground mb-2">
                {isDragActive ? 'Release to import' : 'Import your video files'}
              </p>
              <p className="text-muted-foreground mb-6">Drag and drop or click to browse</p>
            </div>
            
            <Button 
              className="adobe-button-primary border-0 text-white font-medium px-6 py-3 text-sm"
              disabled={isUploading}
              data-testid="browse-files-button"
            >
              <FolderOpen className="mr-2 h-4 w-4" />
              Browse Media
            </Button>
          </div>
          
          <div className="text-xs text-muted-foreground flex items-center justify-center space-x-4">
            <span>Max: 2GB</span>
            <span>•</span>
            <span>MP4, AVI, MOV</span>
          </div>
        </div>
      </div>

      {isUploading && (
        <div className="mt-6 adobe-panel p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-3">
              <div className="w-2 h-2 bg-primary rounded-full animate-pulse"></div>
              <span className="text-sm font-medium text-foreground">Importing media...</span>
            </div>
            <span className="text-sm text-primary font-medium" data-testid="upload-progress-text">
              {uploadProgress}%
            </span>
          </div>
          <div className="adobe-progress-bar h-2">
            <div 
              className="h-full bg-gradient-to-r from-primary to-accent rounded-full transition-all duration-300"
              style={{ width: `${uploadProgress}%` }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
