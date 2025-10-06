const crypto = require("crypto");
const path = require("path");

/**
 * Generate a unique filename for uploaded files
 * @param {string} originalName - Original filename
 * @returns {string} - Unique filename
 */
const generateFileName = (originalName) => {
  const timestamp = Date.now();
  const randomString = crypto.randomBytes(6).toString("hex");
  const extension = path.extname(originalName);
  return `${timestamp}-${randomString}${extension}`;
};

/**
 * Format date for display
 * @param {Date|Object} date - Date object or Firestore timestamp
 * @returns {string} - Formatted date string
 */
const formatDate = (date) => {
  if (!date) return 'Unknown';
  
  let dateObj;
  if (date.seconds) {
    // Firestore timestamp
    dateObj = new Date(date.seconds * 1000);
  } else {
    dateObj = new Date(date);
  }

  return dateObj.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric"
  });
};

/**
 * Truncate text to specified length
 * @param {string} text - Text to truncate
 * @param {number} length - Maximum length
 * @returns {string} - Truncated text
 */
const truncateText = (text, length = 150) => {
  if (!text || text.length <= length) return text;
  return text.substring(0, length).trim() + "...";
};

/**
 * Escape HTML to prevent XSS attacks
 * @param {string} text - Text to escape
 * @returns {string} - Escaped text
 */
const escapeHtml = (text) => {
  const map = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  };
  return text.replace(/[&<>"']/g, function(m) { return map[m]; });
};

/**
 * Validate email format
 * @param {string} email - Email to validate
 * @returns {boolean} - True if valid email
 */
const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * Generate random string for tokens
 * @param {number} length - Length of string
 * @returns {string} - Random string
 */
const generateRandomString = (length = 32) => {
  return crypto.randomBytes(length).toString("hex");
};

/**
 * Check if user owns resource
 * @param {string} userId - Current user ID
 * @param {string} resourceOwnerId - Resource owner ID
 * @returns {boolean} - True if user owns resource
 */
const isOwner = (userId, resourceOwnerId) => {
  return userId === resourceOwnerId;
};

module.exports = {
  generateFileName,
  formatDate,
  truncateText,
  escapeHtml,
  isValidEmail,
  generateRandomString,
  isOwner
};