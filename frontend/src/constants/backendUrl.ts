// Backend URL. Set per environment in .env.development / .env.production
// (or override locally in .env.local). Falls back to the local backend
export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";
