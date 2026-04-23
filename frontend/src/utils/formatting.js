/**
 * Shared formatting utilities
 * Eliminates duplicate utility functions across pages
 */

// Normalize image paths from backend
export const getImageUrl = (imagePath) => {
  if (!imagePath) return "";
  const normalized = imagePath.replace(/\\/g, "/");
  return normalized.startsWith("/") ? normalized : `/${normalized}`;
};

// Generate user initials for avatar
export const getInitials = (name) => {
  if (!name) return "?";
  return name
    .split(" ")
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
};

// Format timestamp to readable format
export const formatTime = (timestamp) => {
  if (!timestamp) return "";
  const date = new Date(timestamp);
  return date.toLocaleString([], {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
};

// Get CSS classes for status badges
export const getStatusClass = (status) => {
  const statusMap = {
    // Request statuses
    pending: "bg-amber-100 text-amber-800 border border-amber-200",
    accepted: "bg-emerald-100 text-emerald-800 border border-emerald-200",
    rejected: "bg-rose-100 text-rose-800 border border-rose-200",
    cancelled: "bg-slate-200 text-slate-700 border border-slate-300",
    // Product statuses
    available: "bg-emerald-100 text-emerald-700 border border-emerald-200",
    sold: "bg-rose-100 text-rose-700 border border-rose-200"
  };

  return statusMap[status] || "bg-slate-100 text-slate-700 border border-slate-200";
};
