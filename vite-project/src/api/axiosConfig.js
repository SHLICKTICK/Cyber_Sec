import axios from "axios";

function resolveApiBaseUrl() {
  const raw = (import.meta.env.VITE_API_URL || "").trim().replace(/\/+$/, "");
  if (!raw) return "/api";

  const isLocalTarget = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/|$)/i.test(raw);
  const isViteDevClient =
    typeof window !== "undefined" &&
    /^(localhost|127\.0\.0\.1)$/i.test(window.location.hostname) &&
    ["5173", "3001"].includes(window.location.port);
  const isSameLocalPort =
    typeof window !== "undefined" &&
    isLocalTarget &&
    Boolean(window.location.port) &&
    raw.includes(`:${window.location.port}`);

  if (isLocalTarget && (!isViteDevClient || isSameLocalPort)) {
    return "/api";
  }

  return raw.endsWith("/api") ? raw : `${raw}/api`;
}

export const API_BASE_URL = resolveApiBaseUrl();

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    "X-Requested-With": "XMLHttpRequest",
  },
  timeout: 10000, // 10 seconds — if no response, give up
});

// Request interceptor — runs before every request
api.interceptors.request.use(
  (config) => {
    // You can add auth tokens here later
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor — runs after every response
api.interceptors.response.use(
  (response) => {
    const contentType = String(response?.headers?.["content-type"] || "");
    const looksLikeHtml =
      typeof response?.data === "string" &&
      /^\s*<!doctype|^\s*<html/i.test(response.data);

    if (contentType.includes("text/html") || looksLikeHtml) {
      const err = new Error(
        "API returned HTML instead of JSON. Make sure the Express backend is running on port 3000."
      );
      err.code = "INVALID_API_RESPONSE";
      err.response = {
        status: response.status,
        data: { message: err.message },
      };
      return Promise.reject(err);
    }

    return response;
  },
  (error) => {
    if (error.code === "ECONNABORTED") {
      console.error("Request timed out — server took too long to respond");
    } else if (!error.response) {
      console.error("Network error — API is unreachable");
    } else {
      console.error(`API error: ${error.response.status}`);
    }
    return Promise.reject(error);
  }
);

export default api;
