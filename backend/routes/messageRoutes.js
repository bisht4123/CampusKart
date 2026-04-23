const express = require("express");
const { createMessage } = require("../controllers/messageController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/", protect, createMessage);

module.exports = router;
