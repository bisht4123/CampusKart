const mongoose = require("mongoose");

const ALLOWED_CATEGORIES = [
  "Room Essentials",
  "Electronics",
  "Study Material",
  "Kitchen Items",
  "Clothing & Accessories",
  "Fitness & Sports"
];

const productSchema = new mongoose.Schema(
  {
    seller: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    category: { type: String, required: true, trim: true, enum: ALLOWED_CATEGORIES },
    usedDuration: { type: String, required: true, trim: true },
    images: {
      type: [String],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length >= 3 && arr.length <= 5,
        message: "Please upload minimum 3 and maximum 5 product images"
      }
    },
    status: {
      type: String,
      enum: ["available", "sold"],
      default: "available"
    },
    listedAt: { type: Date, default: Date.now }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Product", productSchema);
