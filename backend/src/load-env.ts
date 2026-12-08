import { config } from 'dotenv';

// Loads .env.development or .env.production depending on NODE_ENV (default: development).
// Imported first in main.ts, so the variables exist before any other module reads them
const nodeEnv = process.env.NODE_ENV ?? 'development';
const result = config({ path: `.env.${nodeEnv}`, quiet: true });

if (result.error) {
  console.warn(`[env] .env.${nodeEnv} not found, copy it from .env.example`);
}
