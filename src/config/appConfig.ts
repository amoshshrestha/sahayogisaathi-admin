export const appConfig = {
  appName: "Sahayogi Sathi Admin",
  apiUrl: import.meta.env.VITE_API_URL || "http://localhost:5000",
  siteUrl: import.meta.env.VITE_SITE_URL || "http://localhost:5173",
};

/**
 * Turns a stored image path into a URL the admin panel can display:
 *   "/uploads/..." → served by the API (files uploaded through this panel)
 *   "/images/..."  → bundled with the public website
 *   "https://..."  → unchanged
 */
export function mediaUrl(path: string | undefined | null): string {
  if (!path) return "";
  if (/^(https?:|data:|blob:)/i.test(path)) return path;
  if (path.startsWith("/uploads/")) return `${appConfig.apiUrl}${path}`;
  if (path.startsWith("/")) return `${appConfig.siteUrl}${path}`;
  return path;
}
