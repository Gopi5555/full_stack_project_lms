import axios from "axios";
import { API_URL } from "./config";
import { getUser } from "./auth";

// add the login token to every call to our backend
axios.interceptors.request.use((config) => {
  const token = getUser()?.token;
  if (token && config.url?.startsWith(`${API_URL}/api/`)) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// expired or invalid login: go back to the login page
axios.interceptors.response.use(undefined, (error) => {
  if (error.response?.status === 401 && !error.config.url.endsWith("/api/login")) {
    localStorage.removeItem("user");
    window.location.assign("/login");
  }
  return Promise.reject(error);
});
