import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";

interface DashboardStats {
  mediaUploads: number;
  goalsCompleted: number;
  activeProjects: number;
  moodScore: number;
}

export default function StatsCards() {
  const { data: stats, isLoading } = useQuery<DashboardStats>({
    queryKey: ["/api/stats"],
  });

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {[...Array(4)].map((_, i) => (
          <Card key={i} className="p-6 animate-pulse">
            <div className="h-12 bg-gray-200 rounded mb-4"></div>
            <div className="h-8 bg-gray-200 rounded mb-2"></div>
            <div className="h-4 bg-gray-200 rounded"></div>
          </Card>
        ))}
      </div>
    );
  }

  const statsData = [
    {
      title: "Media Uploads",
      value: stats?.mediaUploads || 0,
      subtitle: "This Month",
      icon: "fas fa-photo-video",
      color: "primary",
      trend: { direction: "up", value: "12% increase" }
    },
    {
      title: "Goals Achieved",
      value: stats?.goalsCompleted || 0,
      subtitle: "Completed",
      icon: "fas fa-bullseye",
      color: "secondary",
      trend: { direction: "up", value: "8% increase" }
    },
    {
      title: "Life Projects",
      value: stats?.activeProjects || 0,
      subtitle: "Active",
      icon: "fas fa-clock",
      color: "accent",
      trend: { direction: "neutral", value: "Steady" }
    },
    {
      title: "Mood Score",
      value: stats?.moodScore || 0,
      subtitle: "Average",
      icon: "fas fa-smile",
      color: "purple",
      trend: { direction: "up", value: "5% improvement" }
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      {statsData.map((stat, index) => (
        <Card key={index} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${
              stat.color === 'primary' ? 'bg-primary/10' :
              stat.color === 'secondary' ? 'bg-secondary/10' :
              stat.color === 'accent' ? 'bg-accent/10' :
              'bg-purple-100'
            }`}>
              <i className={`${stat.icon} text-lg ${
                stat.color === 'primary' ? 'text-primary' :
                stat.color === 'secondary' ? 'text-secondary' :
                stat.color === 'accent' ? 'text-accent' :
                'text-purple-600'
              }`}></i>
            </div>
            <span className="text-sm text-gray-500" data-testid={`text-stat-${index}-subtitle`}>
              {stat.subtitle}
            </span>
          </div>
          <p className="text-2xl font-bold text-gray-800" data-testid={`text-stat-${index}-value`}>
            {stat.value}
          </p>
          <p className="text-sm text-gray-600" data-testid={`text-stat-${index}-title`}>
            {stat.title}
          </p>
          <div className={`mt-3 flex items-center text-sm ${
            stat.trend.direction === 'up' ? 'text-green-600' :
            stat.trend.direction === 'down' ? 'text-red-600' :
            'text-blue-600'
          }`}>
            {stat.trend.direction === 'up' && <TrendingUp className="w-4 h-4 mr-1" />}
            {stat.trend.direction === 'down' && <TrendingDown className="w-4 h-4 mr-1" />}
            {stat.trend.direction === 'neutral' && <Minus className="w-4 h-4 mr-1" />}
            <span data-testid={`text-stat-${index}-trend`}>{stat.trend.value}</span>
          </div>
        </Card>
      ))}
    </div>
  );
}
