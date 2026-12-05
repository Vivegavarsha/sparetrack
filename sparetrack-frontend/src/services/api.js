import axios from "axios";

const api = axios.create({
  baseURL: "/api",
  timeout: 15000,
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
