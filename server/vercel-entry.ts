import { createApiApp } from "./app";

// Express app exported directly for Vercel Serverless Functions (api/index.js)
const app = createApiApp();

export default app;
