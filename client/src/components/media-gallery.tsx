import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { queryClient } from "@/lib/queryClient";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { CloudUpload, Expand } from "lucide-react";
import type { MediaUpload } from "@shared/schema";

export default function MediaGallery() {
  const { toast } = useToast();
  const [uploadProgress, setUploadProgress] = useState(0);

  const { data: media, isLoading } = useQuery<MediaUpload[]>({
    queryKey: ["/api/media/recent"],
  });

  const uploadMutation = useMutation({
    mutationFn: async (file: File) => {
      const reader = new FileReader();
      return new Promise((resolve, reject) => {
        reader.onload = async () => {
          try {
            const imageData = reader.result as string;
            const response = await apiRequest("POST", "/api/media/upload", {
              imageData,
              title: file.name,
              description: "Uploaded from dashboard"
            });
            resolve(await response.json());
          } catch (error) {
            reject(error);
          }
        };
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/media/recent"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats"] });
      queryClient.invalidateQueries({ queryKey: ["/api/activities/recent"] });
      toast({
        title: "Upload successful",
        description: "Your media has been uploaded to Cloudinary",
      });
      setUploadProgress(0);
    },
    onError: (error) => {
      toast({
        title: "Upload failed",
        description: "Failed to upload media to Cloudinary",
        variant: "destructive",
      });
      setUploadProgress(0);
    },
  });

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      uploadMutation.mutate(file);
    }
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return "Unknown date";
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return "Today";
    if (diffDays === 1) return "1 day ago";
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} week${Math.floor(diffDays / 7) > 1 ? 's' : ''} ago`;
    return `${Math.floor(diffDays / 30)} month${Math.floor(diffDays / 30) > 1 ? 's' : ''} ago`;
  };

  return (
    <Card className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-800 flex items-center" data-testid="text-media-title">
          <i className="fas fa-images text-primary mr-3"></i>
          Recent Memories
        </h3>
        <div>
          <input
            type="file"
            accept="image/*"
            onChange={handleFileUpload}
            className="hidden"
            id="media-upload"
            data-testid="input-media-upload"
          />
          <Button
            asChild
            className="text-primary hover:text-blue-600 text-sm font-medium bg-transparent hover:bg-transparent p-0"
            disabled={uploadMutation.isPending}
            data-testid="button-upload-media"
          >
            <label htmlFor="media-upload" className="cursor-pointer flex items-center">
              <CloudUpload className="w-4 h-4 mr-2" />
              {uploadMutation.isPending ? "Uploading..." : "Upload to Cloudinary"}
            </label>
          </Button>
        </div>
      </div>
      
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {isLoading ? (
          [...Array(6)].map((_, i) => (
            <div key={i} className="animate-pulse">
              <div className="w-full h-32 bg-gray-200 rounded-lg"></div>
              <div className="h-4 bg-gray-200 rounded mt-2"></div>
            </div>
          ))
        ) : media && media.length > 0 ? (
          media.map((item: any, index: number) => (
            <div key={item.id} className="relative group cursor-pointer" data-testid={`card-media-${index}`}>
              <img 
                src={item.cloudinaryUrl} 
                alt={item.title || "Media upload"} 
                className="w-full h-32 object-cover rounded-lg"
                data-testid={`img-media-${index}`}
              />
              <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-all rounded-lg flex items-center justify-center">
                <Expand className="text-white opacity-0 group-hover:opacity-100 transition-opacity w-5 h-5" />
              </div>
              <p className="text-xs text-gray-500 mt-2" data-testid={`text-media-date-${index}`}>
                {formatDate(item.uploadedAt)}
              </p>
            </div>
          ))
        ) : (
          <div className="col-span-full text-center py-8">
            <i className="fas fa-images text-gray-300 text-4xl mb-4"></i>
            <p className="text-gray-500" data-testid="text-no-media">No media uploaded yet</p>
            <p className="text-gray-400 text-sm" data-testid="text-upload-prompt">Upload your first photo to get started</p>
          </div>
        )}
      </div>

      {/* Cloudinary Integration Status */}
      <div className="mt-6 p-4 bg-blue-50 rounded-lg">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <i className="fas fa-cloud text-blue-600"></i>
            <div>
              <p className="text-sm font-medium text-blue-800" data-testid="text-cloudinary-title">
                Cloudinary Storage
              </p>
              <p className="text-xs text-blue-600" data-testid="text-cloudinary-description">
                Secure media hosting & optimization
              </p>
            </div>
          </div>
          <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full" data-testid="status-cloudinary">
            Connected
          </span>
        </div>
      </div>
    </Card>
  );
}
