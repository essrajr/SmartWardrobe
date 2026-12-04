import axios from "axios";

export const API_URL = "http://localhost:8080";

const api = axios.create({ baseURL: API_URL });

// Avant chaque requête : ajoute le token s'il existe
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Si le token est expiré ou invalide : on déconnecte et on renvoie vers /login
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const url = error.config?.url || "";
    const isAuthCall = url.startsWith("/api/auth");
    if (error.response?.status === 401 && localStorage.getItem("token") && !isAuthCall) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

// Transforme une erreur en message lisible
export function errorMessage(err) {
  if (!err.response) {
    return "Cannot reach the server. Is the backend running?";
  }
  const data = err.response.data;
  if (data && data.message) {
    return data.message;
  }
  if (err.response.status === 401) {
    return "Invalid credentials or session expired.";
  }
  return "Something went wrong (error " + err.response.status + ").";
}

export default api;