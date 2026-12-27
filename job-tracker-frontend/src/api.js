import axios from "axios";
import { endSession, getToken } from "./session";

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL?.trim() ||
    (import.meta.env.DEV ? "http://127.0.0.1:8000/api" : "/api"),
  headers: { Accept: "application/json" },
  timeout: 20000,
});

API.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

API.interceptors.response.use(
  (response) => response,
  (error) => {
    const usedToken = error.config?.headers?.Authorization;
    // Ignore a late answer to an older token, so it can't end a newer session.
    if (error.response?.status === 401 && usedToken && usedToken === `Bearer ${getToken()}`) {
      endSession();
    }
    return Promise.reject(error);
  },
);

export default API;
