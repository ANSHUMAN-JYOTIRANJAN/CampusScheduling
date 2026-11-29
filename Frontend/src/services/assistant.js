import api from "./api";

export const sendChatMessage = async (message, history = []) => {
  const response = await api.post("/assistant/chat", { message, history });
  return response.data;
};

export default {
  sendChatMessage,
};
