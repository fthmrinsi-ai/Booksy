import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

// Attach admin token to admin API requests
api.interceptors.request.use(
  (config) => {
    const url = config.url || "";

    if (url.includes("/admin/") && !url.includes("/admin/auth/login")) {
      const token = localStorage.getItem("adminToken");

      if (token) {
        config.headers = config.headers || {};
        config.headers.set
          ? config.headers.set("Authorization", `Bearer ${token}`)
          : (config.headers.Authorization = `Bearer ${token}`);
      }
    }

    return config;
  },
  (error) => Promise.reject(error),
);

// Handle expired user and admin sessions
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const message = error.response?.data?.message;
    const requestUrl = error.config?.url || "";

    if (
      status === 401 &&
      requestUrl.includes("/admin/") &&
      !requestUrl.includes("/admin/auth/login")
    ) {
      localStorage.removeItem("adminToken");
      localStorage.removeItem("admin");

      if (window.location.pathname !== "/admin/login") {
        window.location.replace("/admin/login");
      }

      return Promise.reject(error);
    }

    if (
      status === 401 &&
      (message === "Account no longer exists" ||
        message === "Session expired. Please login again.")
    ) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.replace("/login");
    }

    if (status === 403 && message === "Your account has been blocked.") {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.replace("/login");
    }

    return Promise.reject(error);
  },
);

export default api;
