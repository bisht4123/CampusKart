const express = require("express");
const { createRequest, getMyRequests, updateRequest, cancelRequest } = require("../controllers/requestController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/", protect, createRequest);
router.get("/my", protect, getMyRequests);
router.patch("/:id", protect, updateRequest);
router.delete("/:id", protect, cancelRequest);

module.exports = router;
