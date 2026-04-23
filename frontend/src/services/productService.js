import api from "./api";

export const fetchProducts = (params) => api.get("/products", { params });
export const fetchProductById = (id) => api.get(`/products/${id}`);
export const createProduct = (formData) =>
  api.post("/products", formData, {
    headers: { "Content-Type": "multipart/form-data" }
  });
export const markProductSold = (id) => api.patch(`/products/${id}/sold`);
export const markProductAvailable = (id) => api.patch(`/products/${id}/available`);
export const deleteProduct = (id) => api.delete(`/products/${id}`);
