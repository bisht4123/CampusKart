import api from "./api";

export const signupUser = (formData) =>
  api.post("/auth/signup", formData, {
    headers: { "Content-Type": "multipart/form-data" }
  });

export const verifyOtp = (payload) => api.post("/auth/verify-otp", payload);
export const resendOtp = (payload) => api.post("/auth/resend-otp", payload);
export const loginUser = (payload) => api.post("/auth/login", payload);
