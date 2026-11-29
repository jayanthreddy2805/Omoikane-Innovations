export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL?.trim().replace(/\/+$/, "") ||
  (process.env.NODE_ENV === "development"
    ? "http://localhost:8080"
    : "https://omoikane-api.onrender.com");

