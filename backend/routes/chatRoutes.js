const express = require("express");
const { createChat, getChatById, getMyChats } = require("../controllers/chatController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/", protect, createChat);
router.get("/", protect, getMyChats);
router.get("/:id", protect, getChatById);

module.exports = router;
