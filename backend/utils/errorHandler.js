/**
 * Standardized error response handler
 * Ensures consistent error format across all endpoints
 */
const sendErrorResponse = (res, statusCode, message, error = null) => {
  const response = { message };
  
  // Only include error details in development
  if (process.env.NODE_ENV === "development" && error) {
    response.error = error.message;
  }
  
  console.error(`[${statusCode}] ${message}`, error?.message || "");
  return res.status(statusCode).json(response);
};

const sendSuccess = (res, statusCode, data) => {
  return res.status(statusCode).json(data);
};

module.exports = { sendErrorResponse, sendSuccess };
