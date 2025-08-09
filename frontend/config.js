// Global configuration for Its My Life portal
window.PORTAL_NAME = "Its My Life";

// Additional configuration options
window.APP_CONFIG = {
    version: "1.0.0",
    description: "Personal Life Management Portal",
    features: [
        "Goal Tracking",
        "Media Gallery", 
        "Activity Feed",
        "Progress Analytics"
    ],
    apiEndpoints: {
        hello: "/api/hello",
        stats: "/api/stats", 
        media: "/api/media/recent",
        goals: "/api/goals",
        activities: "/api/activities/recent"
    },
    database: {
        type: "PostgreSQL",
        schema: "ItsMyLife",
        provider: "Supabase"
    },
    storage: {
        provider: "Cloudinary",
        features: ["Image optimization", "CDN delivery", "Secure uploads"]
    }
};

console.log(`${window.PORTAL_NAME} configuration loaded successfully`);