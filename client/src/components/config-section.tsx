import { Card } from "@/components/ui/card";
import { config } from "@/lib/config";
import { Server, AlertTriangle } from "lucide-react";

export default function ConfigSection() {
  const configItems = [
    { label: "Port", value: config.environment.port, type: "code" },
    { label: "Database", value: "PostgreSQL", type: "badge", variant: "green" },
    { label: "Schema", value: "ItsMyLife", type: "code" },
    { label: "Storage", value: "Cloudinary", type: "badge", variant: "blue" },
    { label: "CORS", value: "Enabled", type: "badge", variant: "green" },
  ];

  const requiredSecrets = [
    "SUPABASE_DB_URL",
    "CLOUDINARY_CLOUD_NAME", 
    "CLOUDINARY_API_KEY",
    "CLOUDINARY_API_SECRET"
  ];

  return (
    <Card className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center" data-testid="text-config-title">
        <Server className="text-gray-600 mr-3 w-5 h-5" />
        Configuration
      </h3>
      
      <div className="space-y-3 text-sm">
        {configItems.map((item, index) => (
          <div key={index} className="flex items-center justify-between" data-testid={`config-item-${index}`}>
            <span className="text-gray-600" data-testid={`text-config-label-${index}`}>
              {item.label}
            </span>
            {item.type === "code" ? (
              <code className="bg-gray-100 px-2 py-1 rounded text-gray-800" data-testid={`text-config-value-${index}`}>
                {item.value}
              </code>
            ) : (
              <span 
                className={`px-2 py-1 rounded text-xs ${
                  item.variant === "green" ? "bg-green-100 text-green-800" : "bg-blue-100 text-blue-800"
                }`}
                data-testid={`badge-config-${index}`}
              >
                {item.value}
              </span>
            )}
          </div>
        ))}
      </div>

      <div className="mt-4 p-3 bg-yellow-50 rounded-lg">
        <p className="text-xs text-yellow-800 font-medium flex items-center" data-testid="text-secrets-warning">
          <AlertTriangle className="w-4 h-4 mr-2" />
          Replit Secrets Required:
        </p>
        <ul className="text-xs text-yellow-700 mt-1 ml-4">
          {requiredSecrets.map((secret, index) => (
            <li key={index} data-testid={`text-secret-${index}`}>
              • {secret}
            </li>
          ))}
        </ul>
      </div>
    </Card>
  );
}
