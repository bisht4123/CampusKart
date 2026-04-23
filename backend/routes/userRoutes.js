const express = require("express");
const { protect } = require("../middleware/authMiddleware");
const { getProfile, getPublicProfile, updateProfile, deleteProfile } = require("../controllers/userController");
const upload = require("../middleware/uploadMiddleware");

const router = express.Router();

router.get("/profile", protect, getProfile);
router.patch("/profile", protect, upload.single("profilePicture"), updateProfile);
router.delete("/profile", protect, deleteProfile);
router.get("/:id", getPublicProfile);

module.exports = router;
