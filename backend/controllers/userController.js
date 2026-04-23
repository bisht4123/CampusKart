const User = require("../models/User");
const Product = require("../models/Product");
const Request = require("../models/Request");
const Chat = require("../models/Chat");
const Message = require("../models/Message");
const bcrypt = require("bcryptjs");
const { sendErrorResponse, sendSuccess } = require("../utils/errorHandler");
const { isResourceOwner } = require("../utils/authHelper");

// Aggregate profile info, listings, requests and sold items.
const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select("-password -otp -otpExpiresAt");
    const myListings = await Product.find({ seller: req.user._id }).sort({ createdAt: -1 });
    const soldItems = await Product.find({ seller: req.user._id, status: "sold" }).sort({ createdAt: -1 });
    const sentRequests = await Request.find({ buyer: req.user._id })
      .populate("product", "title price status images")
      .sort({ createdAt: -1 });
    const receivedRequests = await Request.find({ seller: req.user._id })
      .populate("product", "title price status images")
      .populate("buyer", "name email")
      .sort({ createdAt: 1 });

    return sendSuccess(res, 200, { user, myListings, sentRequests, receivedRequests, soldItems });
  } catch (error) {
    return sendErrorResponse(res, 500, "Could not load profile", error);
  }
};

// Public profile: visible to all users with limited details and active listings only.
const getPublicProfile = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select("name course studentId profilePicture");
    if (!user) return sendErrorResponse(res, 404, "User not found");

    const currentListings = await Product.find({
      seller: user._id,
      status: "available"
    })
      .select("title price category usedDuration images status listedAt")
      .sort({ listedAt: -1 });

    return sendSuccess(res, 200, { user, currentListings });
  } catch (error) {
    return sendErrorResponse(res, 500, "Could not load public profile", error);
  }
};

// Update logged-in user's profile details.
const updateProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) return sendErrorResponse(res, 404, "User not found");

    const { name, studentId, course, currentPassword } = req.body || {};
    if (!currentPassword) {
      return sendErrorResponse(res, 400, "Password is required to edit profile");
    }
    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return sendErrorResponse(res, 401, "Incorrect password");
    }

    if (name) user.name = name.trim();
    if (studentId) user.studentId = studentId.trim();
    if (course) user.course = course.trim();
    if (req.file?.path) user.profilePicture = req.file.path;

    await user.save();

    return sendSuccess(res, 200, {
      message: "Profile updated successfully",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        studentId: user.studentId,
        course: user.course,
        profilePicture: user.profilePicture
      }
    });
  } catch (error) {
    return sendErrorResponse(res, 500, "Could not update profile", error);
  }
};

// Delete logged-in user's account and related data.
const deleteProfile = async (req, res) => {
  try {
    const userId = req.user._id;
    const { currentPassword, confirmDeletion } = req.body || {};
    const user = await User.findById(userId);
    if (!user) return sendErrorResponse(res, 404, "User not found");
    if (!currentPassword) {
      return sendErrorResponse(res, 400, "Password is required to delete profile");
    }
    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return sendErrorResponse(res, 401, "Incorrect password");
    }
    if (!confirmDeletion) {
      return sendSuccess(res, 200, { message: "Password verified. Please confirm deletion." });
    }

    const products = await Product.find({ seller: userId }).select("_id");
    const productIds = products.map((p) => p._id);

    const chats = await Chat.find({
      $or: [{ buyer: userId }, { seller: userId }, { product: { $in: productIds } }]
    }).select("_id");
    const chatIds = chats.map((c) => c._id);

    await Message.deleteMany({
      $or: [{ sender: userId }, { chat: { $in: chatIds } }]
    });
    await Chat.deleteMany({ _id: { $in: chatIds } });
    await Request.deleteMany({
      $or: [{ buyer: userId }, { seller: userId }, { product: { $in: productIds } }]
    });
    await Product.deleteMany({ seller: userId });
    await user.deleteOne();

    return sendSuccess(res, 200, { message: "Profile deleted successfully" });
  } catch (error) {
    return sendErrorResponse(res, 500, "Could not delete profile", error);
  }
};

module.exports = { getProfile, getPublicProfile, updateProfile, deleteProfile };
