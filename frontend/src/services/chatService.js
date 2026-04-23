import api from "./api";

export const createChat = (requestId) => api.post("/chat", { requestId });
export const fetchMyChats = () => api.get("/chat");
export const fetchChat = (chatId) => api.get(`/chat/${chatId}`);
export const sendMessage = (chatId, content) => api.post("/messages", { chatId, content });
