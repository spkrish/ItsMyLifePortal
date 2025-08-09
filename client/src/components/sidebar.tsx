import { config } from "@/lib/config";
import { Heart, BarChart3, Images, Target, Calendar, Settings } from "lucide-react";

export default function Sidebar() {
  return (
    <aside className="w-64 bg-white shadow-lg border-r border-gray-200">
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-gradient-to-br from-primary to-secondary rounded-lg flex items-center justify-center">
            <Heart className="text-white w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-800" data-testid="text-portal-name">
              {config.portalName}
            </h1>
            <p className="text-sm text-gray-500" data-testid="text-portal-subtitle">
              Personal Portal
            </p>
          </div>
        </div>
      </div>
      
      <nav className="p-4">
        <ul className="space-y-2">
          <li>
            <a 
              href="#" 
              className="flex items-center space-x-3 px-4 py-3 rounded-lg bg-primary text-white"
              data-testid="link-dashboard"
            >
              <BarChart3 className="w-5 h-5" />
              <span>Dashboard</span>
            </a>
          </li>
          <li>
            <a 
              href="#" 
              className="flex items-center space-x-3 px-4 py-3 rounded-lg text-gray-600 hover:bg-gray-100 transition-colors"
              data-testid="link-media-gallery"
            >
              <Images className="w-5 h-5" />
              <span>Media Gallery</span>
            </a>
          </li>
          <li>
            <a 
              href="#" 
              className="flex items-center space-x-3 px-4 py-3 rounded-lg text-gray-600 hover:bg-gray-100 transition-colors"
              data-testid="link-life-goals"
            >
              <Target className="w-5 h-5" />
              <span>Life Goals</span>
            </a>
          </li>
          <li>
            <a 
              href="#" 
              className="flex items-center space-x-3 px-4 py-3 rounded-lg text-gray-600 hover:bg-gray-100 transition-colors"
              data-testid="link-timeline"
            >
              <Calendar className="w-5 h-5" />
              <span>Timeline</span>
            </a>
          </li>
          <li>
            <a 
              href="#" 
              className="flex items-center space-x-3 px-4 py-3 rounded-lg text-gray-600 hover:bg-gray-100 transition-colors"
              data-testid="link-settings"
            >
              <Settings className="w-5 h-5" />
              <span>Settings</span>
            </a>
          </li>
        </ul>
      </nav>
      
      {/* API Status Indicator */}
      <div className="absolute bottom-6 left-6 right-6">
        <div className="bg-green-50 border border-green-200 rounded-lg p-3">
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" data-testid="status-indicator"></div>
            <span className="text-sm text-green-700 font-medium" data-testid="text-api-status">
              API Connected
            </span>
          </div>
          <p className="text-xs text-green-600 mt-1" data-testid="text-server-status">
            Express Server Running
          </p>
        </div>
      </div>
    </aside>
  );
}
