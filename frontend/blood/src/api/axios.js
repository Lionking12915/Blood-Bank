// src/api/axios.js
import axios from "axios";

const API = axios.create({
  baseURL: "http://127.0.0.1:8000/api/",
  headers: {
    "Content-Type": "application/json",
  },
});

// ✅ Attach token to protected requests
API.interceptors.request.use((req) => {
  const token = localStorage.getItem("access");
  if (
    token &&
    !req.url.includes("register") &&
    !req.url.includes("login")
  ) {
    req.headers.Authorization = `Bearer ${token}`;
    console.log("🔑 Attached token to request:", req.url); // ✅ Debug
  }
  return req;
});

// ✅ Handle expired tokens automatically
API.interceptors.response.use(
  (res) => res,
  async (err) => {
    const originalRequest = err.config;

    // If access token expired → try refresh
    if (err.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      try {
        const refresh = localStorage.getItem("refresh");
        if (refresh) {
          const res = await axios.post("http://127.0.0.1:8000/api/token/refresh/", {
            refresh,
          });

          const newAccess = res.data.access;
          localStorage.setItem("access", newAccess);

          // Retry the original request with new access token
          originalRequest.headers.Authorization = `Bearer ${newAccess}`;
          console.log("♻️ Token refreshed, retrying:", originalRequest.url);
          return API(originalRequest);
        }
      } catch (refreshError) {
        console.error("❌ Refresh token expired or invalid. Logging out...");
        localStorage.clear();
        window.location.href = "/login"; // force login
      }
    }

    // ✅ Extra: Show a clearer message for unauthorized (non-admin) users
    if (err.response?.status === 403) {
      console.warn("⚠️ Access forbidden. Are you logged in as Admin?");
    }

    return Promise.reject(err);
  }
);

export default API;
