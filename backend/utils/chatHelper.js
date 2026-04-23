/**
 * Chat-related helper functions
 * Consolidates duplicate chat creation logic
 */
const Chat = require("../models/Chat");
const Message = require("../models/Message");

// Create or get existing chat from request
const getOrCreateChat = async (request) => {
  const chat = await Chat.findOneAndUpdate(
    { request: request._id },
    {
      product: request.product._id,
      request: request._id,
      buyer: request.buyer,
      seller: request.seller
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  return chat;
};

// Seed first message in chat if empty
const seedChatMessage = async (chatId, senderId, content) => {
  const existingCount = await Message.countDocuments({ chat: chatId });
  if (existingCount === 0) {
    await Message.create({
      chat: chatId,
      sender: senderId,
      content
    });
  }
};

module.exports = { getOrCreateChat, seedChatMessage };
