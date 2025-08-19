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
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 mb-8">
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Upload Your Video</h2>
        <p className="text-gray-600">
          Drag and drop your video file or click to browse. Supports MP4, AVI, MOV formats.
        </p>
      </div>

      <div
        {...getRootProps()}
        className={`
          border-2 border-dashed rounded-xl p-12 text-center cursor-pointer transition-colors
          ${isDragActive 
            ? 'border-primary bg-blue-50' 
            : 'border-gray-300 bg-gray-50 hover:border-primary hover:bg-gray-100'
          }
          ${isUploading ? 'pointer-events-none opacity-50' : ''}
        `}
        data-testid="upload-zone"
      >
        <input {...getInputProps()} />
        
        <div className="space-y-4">
          <div className="text-6xl text-gray-400">
            <CloudUpload className="mx-auto h-16 w-16" />
          </div>
          
          <div>
            <p className="text-xl font-semibold text-gray-700 mb-2">
              {isDragActive ? 'Drop your video here' : 'Drop your video here'}
            </p>
            <p className="text-gray-500 mb-4">or click to select files</p>
            
            <Button 
              className="bg-primary text-white hover:bg-blue-700"
              disabled={isUploading}
              data-testid="browse-files-button"
            >
              <FolderOpen className="mr-2 h-4 w-4" />
              Browse Files
            </Button>
          </div>
          
          <div className="text-sm text-gray-400">
            Maximum file size: 2GB • Supported formats: MP4, AVI, MOV
          </div>
        </div>
      </div>

      {isUploading && (
        <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-blue-900">Uploading video...</span>
            <span className="text-sm text-blue-700" data-testid="upload-progress-text">
              {uploadProgress}%
            </span>
          </div>
          <Progress 
            value={uploadProgress} 
            className="h-2"
            data-testid="upload-progress-bar"
          />
        </div>
      )}
    </div>
  );
}
