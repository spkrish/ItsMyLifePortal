import { useQuery } from "@tanstack/react-query";
import Sidebar from "@/components/sidebar";
import StatsCards from "@/components/stats-cards";
import MediaGallery from "@/components/media-gallery";
import GoalsSection from "@/components/goals-section";
import ActivityFeed from "@/components/activity-feed";
import ConfigSection from "@/components/config-section";
import { Button } from "@/components/ui/button";
import { User, Plus } from "lucide-react";

export default function Dashboard() {
  const { data: apiStatus } = useQuery({
    queryKey: ["/api/hello"],
    refetchInterval: 30000, // Check API status every 30 seconds
  });

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      
      <main className="flex-1 overflow-auto">
        {/* Header */}
        <header className="bg-white border-b border-gray-200 px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-gray-800" data-testid="text-dashboard-title">
                Dashboard Overview
              </h2>
              <p className="text-gray-600 mt-1" data-testid="text-dashboard-subtitle">
                Welcome back to your personal life management portal
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <Button 
                className="bg-primary text-white hover:bg-blue-600 transition-colors"
                data-testid="button-add-entry"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add New Entry
              </Button>
              <div className="w-10 h-10 bg-gray-300 rounded-full flex items-center justify-center" data-testid="img-user-avatar">
                <User className="w-5 h-5 text-gray-600" />
              </div>
            </div>
          </div>
        </header>

        <div className="p-8">
          {/* API Response Demo Section */}
          <div className="mb-8">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center" data-testid="text-api-section-title">
                <i className="fas fa-server text-primary mr-3"></i>
                API Connection Test
              </h3>
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <p className="text-sm text-gray-600 mb-3" data-testid="text-api-response-label">
                    Sample GET /api/hello Response:
                  </p>
                  <div className="bg-gray-900 rounded-lg p-4">
                    <code className="text-green-400 text-sm" data-testid="text-api-response">
                      {apiStatus ? JSON.stringify(apiStatus, null, 2) : "Loading..."}
                    </code>
                  </div>
                </div>
                <div>
                  <p className="text-sm text-gray-600 mb-3" data-testid="text-db-schema-label">
                    Database Schema:
                  </p>
                  <div className="bg-blue-50 rounded-lg p-4">
                    <div className="flex items-center space-x-2 mb-2">
                      <i className="fas fa-database text-blue-600"></i>
                      <span className="font-mono text-sm text-blue-800" data-testid="text-db-type">
                        PostgreSQL
                      </span>
                    </div>
                    <p className="text-sm text-blue-700">
                      Schema: <code className="bg-blue-100 px-2 py-1 rounded" data-testid="text-db-schema">ItsMyLife</code>
                    </p>
                    <p className="text-sm text-blue-600 mt-2" data-testid="text-db-status">
                      ✓ Connected via Supabase
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <StatsCards />

          {/* Content Sections */}
          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <MediaGallery />
            </div>

            {/* Right Sidebar */}
            <div className="space-y-6">
              <GoalsSection />
              <ActivityFeed />
              <ConfigSection />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
