/**
 * Authentication and authorization helper functions
 * Reduces code duplication across controllers
 */

// Check if user owns resource (seller/owner check)
const isResourceOwner = (resourceUserId, currentUserId) => {
  return resourceUserId.toString() === currentUserId.toString();
};

// Check if user is participant in a chat
const isChatParticipant = (chat, userId) => {
  return (
    chat.buyer.toString() === userId.toString() ||
    chat.seller.toString() === userId.toString()
  );
};

// Check if user can access request
const canAccessRequest = (request, userId, isAsBuyer = true) => {
  if (isAsBuyer) {
    return isResourceOwner(request.buyer, userId);
  }
  return isResourceOwner(request.seller, userId);
};

module.exports = { isResourceOwner, isChatParticipant, canAccessRequest };
