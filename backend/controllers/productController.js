const Product = require("../models/Product");
const Request = require("../models/Request");
const { sendErrorResponse, sendSuccess } = require("../utils/errorHandler");
const { isResourceOwner } = require("../utils/authHelper");

// Create a product listing linked to the logged-in seller.
const createProduct = async (req, res) => {
  try {
    const { title, description, price, category, usedDuration } = req.body;
    const images = req.files ? req.files.map((file) => file.path) : [];
    if (images.length < 3 || images.length > 5) {
      return sendErrorResponse(res, 400, "Please upload minimum 3 and maximum 5 product images");
    }

    const product = await Product.create({
      seller: req.user._id,
      title,
      description,
      price,
      category,
      usedDuration,
      images
    });

    return sendSuccess(res, 201, product);
  } catch (error) {
    return sendErrorResponse(res, 500, "Could not create product", error);
  }
};

// Fetch all available products with optional filters.
const getProducts = async (req, res) => {
  try {
    const { category, minPrice, maxPrice, search } = req.query;
    const filter = { status: "available" };

    if (category) filter.category = category;
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }
    if (search) filter.title = { $regex: search, $options: "i" };

    const products = await Product.find(filter)
      .populate("seller", "name email")
      .sort({ listedAt: -1 });

    return sendSuccess(res, 200, products);
  } catch (error) {
    return sendErrorResponse(res, 500, "Could not fetch products", error);
  }
};

// Fetch one product and its request queue.
const getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id).populate("seller", "name email");
    if (!product) return sendErrorResponse(res, 404, "Product not found");

    const requests = await Request.find({ product: product._id })
      .populate("buyer", "name email")
      .sort({ createdAt: 1 });

    return sendSuccess(res, 200, { product, requests });
  } catch (error) {
    return sendErrorResponse(res, 500, "Could not fetch product", error);
  }
};

// Seller marks product as sold and auto-cancels pending requests.
const markSold = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return sendErrorResponse(res, 404, "Product not found");
    if (!isResourceOwner(product.seller, req.user._id)) {
      return sendErrorResponse(res, 403, "Only seller can mark sold");
    }

    product.status = "sold";
    await product.save();

    await Request.updateMany(
      { product: product._id, status: "pending" },
      { $set: { status: "cancelled" } }
    );

    return sendSuccess(res, 200, { message: "Product marked as sold and pending requests cancelled" });
  } catch (error) {
    return sendErrorResponse(res, 500, "Could not mark sold", error);
  }
};

// Seller can undo sold status and mark listing available again.
const markAvailable = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return sendErrorResponse(res, 404, "Product not found");
    if (!isResourceOwner(product.seller, req.user._id)) {
      return sendErrorResponse(res, 403, "Only seller can change status");
    }

    product.status = "available";
    await product.save();
    return sendSuccess(res, 200, { message: "Product marked as available again" });
  } catch (error) {
    return sendErrorResponse(res, 500, "Could not mark available", error);
  }
};

// Seller can delete their own listing.
const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return sendErrorResponse(res, 404, "Product not found");
    if (!isResourceOwner(product.seller, req.user._id)) {
      return sendErrorResponse(res, 403, "Only seller can delete product");
    }

    await Request.deleteMany({ product: product._id });
    await product.deleteOne();
    return sendSuccess(res, 200, { message: "Product deleted successfully" });
  } catch (error) {
    return sendErrorResponse(res, 500, "Could not delete product", error);
  }
};

module.exports = {
  createProduct,
  getProducts,
  getProductById,
  markSold,
  markAvailable,
  deleteProduct
};
