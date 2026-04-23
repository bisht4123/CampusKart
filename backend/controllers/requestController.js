const Request = require("../models/Request");
const Product = require("../models/Product");
const { sendErrorResponse, sendSuccess } = require("../utils/errorHandler");
const { isResourceOwner } = require("../utils/authHelper");
const { getOrCreateChat, seedChatMessage } = require("../utils/chatHelper");

// Buyer sends a request to buy an available product.
const createRequest = async (req, res) => {
  try {
    const { productId } = req.body;
    const product = await Product.findById(productId);
    if (!product) return sendErrorResponse(res, 404, "Product not found");
    if (product.status !== "available") return sendErrorResponse(res, 400, "Product is sold");
    if (isResourceOwner(product.seller, req.user._id)) {
      return sendErrorResponse(res, 400, "You cannot request your own product");
    }

    const request = await Request.create({
      product: product._id,
      buyer: req.user._id,
      seller: product.seller
    });

    return sendSuccess(res, 201, request);
  } catch (error) {
    if (error.code === 11000) {
      return sendErrorResponse(res, 400, "You already requested this product");
    }
    return sendErrorResponse(res, 500, "Could not create request", error);
  }
};

// Return requests sent by buyer and received by seller.
const getMyRequests = async (req, res) => {
  try {
    const sent = await Request.find({ buyer: req.user._id })
      .populate("product", "title price status images")
      .populate("seller", "name email profilePicture")
      .sort({ createdAt: -1 });

    const received = await Request.find({ seller: req.user._id })
      .populate("product", "title price status images")
      .populate("buyer", "name email profilePicture")
      .sort({ createdAt: -1 });

    return sendSuccess(res, 200, { sent, received });
  } catch (error) {
    return sendErrorResponse(res, 500, "Could not fetch requests", error);
  }
};

// Seller accepts or rejects a request.
const updateRequest = async (req, res) => {
  try {
    const { status } = req.body;
    if (!["accepted", "rejected"].includes(status)) {
      return sendErrorResponse(res, 400, "Invalid status");
    }

    const request = await Request.findById(req.params.id).populate("product");
    if (!request) return sendErrorResponse(res, 404, "Request not found");
    if (!isResourceOwner(request.seller, req.user._id)) {
      return sendErrorResponse(res, 403, "Only seller can update this request");
    }
    if (request.status !== "pending") {
      return sendErrorResponse(res, 400, "Only pending requests can be updated");
    }

    if (status === "accepted") {
      const acceptedForSameProduct = await Request.findOne({
        product: request.product._id,
        status: "accepted",
        _id: { $ne: request._id }
      });
      if (acceptedForSameProduct) {
        return sendErrorResponse(res, 400, "A request is already accepted for this product");
      }

      request.status = "accepted";
      await request.save();

      const chat = await getOrCreateChat(request);
      await seedChatMessage(
        chat._id,
        request.seller,
        "Request accepted. You can now chat here to finalize the deal."
      );
    } else {
      request.status = "rejected";
      await request.save();
    }

    return sendSuccess(res, 200, { message: `Request ${status}` });
  } catch (error) {
    return sendErrorResponse(res, 500, "Could not update request", error);
  }
};

// Buyer can cancel only their pending request.
const cancelRequest = async (req, res) => {
  try {
    const request = await Request.findById(req.params.id);
    if (!request) return sendErrorResponse(res, 404, "Request not found");

    if (!isResourceOwner(request.buyer, req.user._id)) {
      return sendErrorResponse(res, 403, "Only buyer can cancel this request");
    }

    if (request.status !== "pending") {
      return sendErrorResponse(res, 400, "Only pending requests can be canceled");
    }

    await request.deleteOne();
    return sendSuccess(res, 200, { message: "Request canceled" });
  } catch (error) {
    return sendErrorResponse(res, 500, "Could not cancel request", error);
  }
};

module.exports = { createRequest, getMyRequests, updateRequest, cancelRequest };
