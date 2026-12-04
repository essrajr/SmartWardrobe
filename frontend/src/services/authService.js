import api from "./api";

export const register = (data) => api.post("/api/auth/register", data);

export const login = (data) => api.post("/api/auth/login", data);

export const getMe = () => api.get("/api/users/me");

export const updateProfile = (data) => api.put("/api/users/me", data);

export const changePassword = (data) => api.put("/api/users/me/password", data);
