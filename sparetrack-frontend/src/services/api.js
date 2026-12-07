import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api",
  timeout: 60000,

  headers: {
    "X-Requested-With": "XMLHttpRequest",
  },
});

let credentials = null;

export const setCredentials = (username, password) => {
  credentials = { username, password };
};

export const clearCredentials = () => {
  credentials = null;
};

api.interceptors.request.use((config) => {
  if (credentials) {
    config.auth = credentials;
  }

  return config;
});

export default api;
