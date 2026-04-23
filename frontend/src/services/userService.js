/**
 * User Service
 * Handles all user-related API calls
 */
import api from "./api";

export const fetchProfile = () => api.get("/users/profile");

export const updateProfile = (formData) =>
  api.patch("/users/profile", formData, {
    headers: { "Content-Type": "multipart/form-data" }
  });

export const deleteProfile = (payload) => api.delete("/users/profile", { data: payload });

export const fetchPublicProfile = (userId) => api.get(`/users/${userId}`);
