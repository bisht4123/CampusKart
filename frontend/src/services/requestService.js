import api from "./api";

export const sendBuyRequest = (productId) => api.post("/requests", { productId });
export const fetchMyRequests = () => api.get("/requests/my");
export const updateRequestStatus = (id, status) => api.patch(`/requests/${id}`, { status });
export const cancelBuyRequest = (id) => api.delete(`/requests/${id}`);
