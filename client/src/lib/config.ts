export const PORTAL_NAME = "Its My Life";

export const config = {
  portalName: PORTAL_NAME,
  apiBaseUrl: "/api",
  cloudinary: {
    cloudName: import.meta.env.VITE_CLOUDINARY_CLOUD_NAME || "its-my-life",
  },
  environment: {
    port: import.meta.env.PORT || "3000",
    isDevelopment: import.meta.env.DEV,
  }
};

// Make portal name available globally (for compatibility with original design)
if (typeof window !== 'undefined') {
  (window as any).PORTAL_NAME = PORTAL_NAME;
}
