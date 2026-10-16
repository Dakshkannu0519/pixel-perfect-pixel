/** Public config. Leave empty until real values exist — UI hides dependent features. */
export const GITHUB_URL: string = import.meta.env['VITE_GITHUB_URL'] ?? "";
/** Base URL of the FastAPI processing backend (e.g. on Railway). */
export const API_URL: string = import.meta.env['VITE_CLIPFORGE_API_URL'] || "https://clipforge-ai-backend-production.up.railway.app";
