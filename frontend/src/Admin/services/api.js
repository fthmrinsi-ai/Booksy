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
api.interceptors.request.use(
  (config) => {
    const url = config.url || "";
    const token = localStorage.getItem("adminToken");

    console.log("ADMIN REQUEST INTERCEPTOR:", {
      url,
      tokenExists: !!token,
      tokenLength: token?.length,
    });

    if (url.includes("/admin/") && !url.includes("/admin/auth/login")) {
      if (token) {
        config.headers = config.headers || {};
        config.headers.Authorization = `Bearer ${token}`;

        console.log("ADMIN AUTH HEADER ATTACHED:", {
          attached: !!config.headers.Authorization,
        });
      } else {
        console.log("ADMIN TOKEN NOT FOUND");
      }
    }

    return config;
  },
  (error) => Promise.reject(error),
);
export default api;
