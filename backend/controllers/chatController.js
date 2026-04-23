const Chat = require("../models/Chat");
const Message = require("../models/Message");
const Request = require("../models/Request");
const { sendErrorResponse, sendSuccess } = require("../utils/errorHandler");
const { isChatParticipant } = require("../utils/authHelper");
const { getOrCreateChat } = require("../utils/chatHelper");

// Create chat after a request is accepted.
const createChat = async (req, res) => {
  try {
    const { requestId } = req.body;
    const request = await Request.findById(requestId).populate("product");
    if (!request) return sendErrorResponse(res, 404, "Request not found");
    if (request.status !== "accepted") {
      return sendErrorResponse(res, 400, "Chat allowed only for accepted requests");
    }
    
    if (!isChatParticipant({ buyer: request.buyer, seller: request.seller }, req.user._id)) {
      return sendErrorResponse(res, 403, "Unauthorized for this chat");
    }

    const chat = await getOrCreateChat(request);
    return sendSuccess(res, 201, chat);
  } catch (error) {
    return sendErrorResponse(res, 500, "Could not create chat", error);
  }
};

// Get chat messages for buyer or seller.
const getChatById = async (req, res) => {
  try {
    const chat = await Chat.findById(req.params.id).populate("product", "title images");
    if (!chat) return sendErrorResponse(res, 404, "Chat not found");

    if (!isChatParticipant(chat, req.user._id)) {
      return sendErrorResponse(res, 403, "Unauthorized for this chat");
    }

    const messages = await Message.find({ chat: chat._id })
      .populate("sender", "name email profilePicture")
      .sort({ createdAt: 1 });

    return sendSuccess(res, 200, { chat, messages });
  } catch (error) {
    return sendErrorResponse(res, 500, "Could not fetch chat", error);
  }
};

// List chats where logged-in user is buyer or seller.
const getMyChats = async (req, res) => {
  try {
    const chats = await Chat.find({
      $or: [{ buyer: req.user._id }, { seller: req.user._id }]
    })
      .populate("buyer", "name email profilePicture")
      .populate("seller", "name email profilePicture")
      .populate("product", "title images")
      .sort({ createdAt: -1 });

    const chatIds = chats.map((chat) => chat._id);
    const latestMessages = await Message.find({ chat: { $in: chatIds } })
      .populate("sender", "name email profilePicture")
      .sort({ createdAt: -1 });

    const latestByChatId = new Map();
    latestMessages.forEach((message) => {
      const key = message.chat.toString();
      if (!latestByChatId.has(key)) {
        latestByChatId.set(key, message);
      }
    });

    const summaries = chats
      .map((chat) => {
        const chatId = chat._id.toString();
        const buyerId = chat.buyer?._id?.toString();
        const currentUserId = req.user._id.toString();
        const otherParticipant =
          buyerId === currentUserId ? chat.seller : chat.buyer;
        const lastMessage = latestByChatId.get(chatId);

        return {
          _id: chat._id,
          product: chat.product,
          participant: otherParticipant
            ? {
                _id: otherParticipant._id,
                name: otherParticipant.name,
                email: otherParticipant.email,
                profilePicture: otherParticipant.profilePicture || ""
              }
            : null,
          lastMessage: lastMessage
            ? {
                _id: lastMessage._id,
                content: lastMessage.content,
                createdAt: lastMessage.createdAt,
                sender: lastMessage.sender
                  ? {
                      _id: lastMessage.sender._id,
                      name: lastMessage.sender.name,
                      profilePicture: lastMessage.sender.profilePicture || ""
                    }
                  : null
              }
            : null,
          lastActivityAt: lastMessage?.createdAt || chat.createdAt
        };
      })
      .sort(
        (a, b) =>
          new Date(b.lastActivityAt).getTime() - new Date(a.lastActivityAt).getTime()
      );

    return sendSuccess(res, 200, summaries);
  } catch (error) {
    return sendErrorResponse(res, 500, "Could not fetch chats", error);
  }
};

module.exports = { createChat, getChatById, getMyChats };
