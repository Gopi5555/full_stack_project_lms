// Backend base URL. Set REACT_APP_API_URL at build time (see .env.example).
// An empty string means "same origin" (used with the nginx /api proxy).
export const API_URL = (
  process.env.REACT_APP_API_URL ?? "http://localhost:8080"
).replace(/\/$/, "");
