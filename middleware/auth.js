const jwt = require('jsonwebtoken');
const asyncHandler = require('express-async-handler');

// Protect routes - require authentication
const protect = asyncHandler(async (req, res, next) => {
  let token;

  // Check for token in cookies first, then Authorization header
  if (req.cookies.authentication_token) {
    token = req.cookies.authentication_token;
  } else if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    res.status(401);
    throw new Error('Not authorized, no token provided');
  }

  try {
    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Add user info to request
    req.user = {
      userId: decoded.userId,
      email: decoded.email,
      displayName: decoded.displayName
    };

    next();
  } catch (error) {
    console.error('Token verification failed:', error.message);
    res.status(401);
    throw new Error('Not authorized, invalid token');
  }
});

// Check if authenticated (doesn't throw error, just sets flag)
const checkAuth = (req, res, next) => {
  const token = req.cookies.authentication_token;
  
  if (token) {
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = {
        userId: decoded.userId,
        email: decoded.email,
        displayName: decoded.displayName
      };
      req.isAuthenticated = true;
    } catch (error) {
      req.isAuthenticated = false;
    }
  } else {
    req.isAuthenticated = false;
  }
  
  next();
};

module.exports = { protect, checkAuth };