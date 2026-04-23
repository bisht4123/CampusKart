const Message = require("../models/Message");
const Chat = require("../models/Chat");
const { sendErrorResponse, sendSuccess } = require("../utils/errorHandler");
const { isChatParticipant } = require("../utils/authHelper");

// Store a message in a chat and optionally emit over Socket.io.
const createMessage = async (req, res) => {
  try {
    const { chatId, content } = req.body;
    const chat = await Chat.findById(chatId);
    if (!chat) return sendErrorResponse(res, 404, "Chat not found");

    if (!isChatParticipant(chat, req.user._id)) {
      return sendErrorResponse(res, 403, "Unauthorized for this chat");
    }

    const message = await Message.create({
      chat: chat._id,
      sender: req.user._id,
      content
    });
    const populated = await message.populate("sender", "name email");

    const io = req.app.get("io");
    if (io) {
      io.to(chat._id.toString()).emit("new_message", populated);
    }

    return sendSuccess(res, 201, populated);
  } catch (error) {
    return sendErrorResponse(res, 500, "Could not send message", error);
  }
};

module.exports = { createMessage };
