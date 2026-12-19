import axios from "axios";

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL?.trim() ||
    (import.meta.env.DEV ? "http://127.0.0.1:8000/api" : "/api"),
});

API.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

API.interceptors.response.use(
  (res) => res,
  (err) => {
    const status = err.response?.status;
    const url = err.config?.url || "";

    if (
      status === 401 &&
      !url.includes("/login") &&
      !url.includes("/register")
    ) {
      localStorage.removeItem("token");
      window.location.href = "/";
    }

    return Promise.reject(err);
  }
);

export default API;
