import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Clock, Check, Upload, Book, Zap } from "lucide-react";
import type { Activity } from "@shared/schema";

export default function ActivityFeed() {
  const { data: activities, isLoading } = useQuery<Activity[]>({
    queryKey: ["/api/activities/recent"],
  });

  const getActivityIcon = (type: string) => {
    switch (type) {
      case "goal_complete":
      case "milestone":
        return <Check className="text-green-600 w-4 h-4" />;
      case "media_upload":
        return <Upload className="text-blue-600 w-4 h-4" />;
      case "reading":
        return <Book className="text-purple-600 w-4 h-4" />;
      default:
        return <Zap className="text-orange-600 w-4 h-4" />;
    }
  };

  const getActivityBgColor = (type: string) => {
    switch (type) {
      case "goal_complete":
      case "milestone":
        return "bg-green-100";
      case "media_upload":
        return "bg-blue-100";
      case "reading":
        return "bg-purple-100";
      default:
        return "bg-orange-100";
    }
  };

  const formatTimeAgo = (dateString: string | null) => {
    if (!dateString) return "Unknown time";
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = now.getTime() - date.getTime();
    const diffHours = Math.floor(diffTime / (1000 * 60 * 60));
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffHours < 1) return "Just now";
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
  };

  return (
    <Card className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center" data-testid="text-activity-title">
        <Clock className="text-accent mr-3 w-5 h-5" />
        Recent Activity
      </h3>
      
      {isLoading ? (
        <div className="space-y-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="flex items-start space-x-3 animate-pulse">
              <div className="w-8 h-8 bg-gray-200 rounded-full flex-shrink-0"></div>
              <div className="flex-1">
                <div className="h-4 bg-gray-200 rounded mb-1"></div>
                <div className="h-3 bg-gray-200 rounded w-20"></div>
              </div>
            </div>
          ))}
        </div>
      ) : activities && activities.length > 0 ? (
        <div className="space-y-4">
          {activities.map((activity: any, index: number) => (
            <div key={activity.id} className="flex items-start space-x-3" data-testid={`card-activity-${index}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${getActivityBgColor(activity.type)}`}>
                {getActivityIcon(activity.type)}
              </div>
              <div>
                <p className="text-sm text-gray-800" data-testid={`text-activity-description-${index}`}>
                  {activity.description}
                </p>
                <p className="text-xs text-gray-500" data-testid={`text-activity-time-${index}`}>
                  {formatTimeAgo(activity.createdAt)}
                </p>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-8">
          <Clock className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500" data-testid="text-no-activities">No recent activity</p>
          <p className="text-gray-400 text-sm" data-testid="text-activity-prompt">Start using the portal to see your activity here</p>
        </div>
      )}
    </Card>
  );
}
