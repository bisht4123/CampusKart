const express = require("express");
const {
  createProduct,
  getProducts,
  getProductById,
  markSold,
  markAvailable,
  deleteProduct
} = require("../controllers/productController");
const { protect } = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");

const router = express.Router();

router.get("/", getProducts);
router.post("/", protect, upload.array("images", 5), createProduct);
router.get("/:id", getProductById);
router.patch("/:id/sold", protect, markSold);
router.patch("/:id/available", protect, markAvailable);
router.delete("/:id", protect, deleteProduct);

module.exports = router;
