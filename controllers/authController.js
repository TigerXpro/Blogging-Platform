const asyncHandler = require("express-async-handler");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut } = require("firebase/auth");
const { auth } = require("../config/database");
const User = require("../models/userModel");
const { isValidEmail } = require("../utils/helpers")

// Generate JWT Token
const generateToken = (user) => {
  return jwt.sign(
    {
      userId: user.uid,
      email: user.email,
      displayName: user.displayName
    },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRE }
  );
};

// Set cookie options
const getCookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "strict",
  maxAge: 30 * 24 * 60 * 60 * 1000 // 30 days
});

// @desc    Register new user
// @route   POST /api/auth/register
// @access  Public
const registerUser = asyncHandler(async (req, res) => {
  const { email, password, displayName } = req.body;

  // Validation
  if (!email || !password || !displayName) {
    res.status(400);
    throw new Error("Please provide email, password, and display name");
  }

  if (!isValidEmail(email)) {
    res.status(400);
    throw new Error("Please provide a valid email address");
  }

  if (password.length < 6) {
    res.status(400);
    throw new Error("Password must be at least 6 characters");
  }

  try {
    // Create user with Firebase Auth
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const firebaseUser = userCredential.user;

    // Create user in Firestore
    const user = new User({
      uid: firebaseUser.uid,
      email: firebaseUser.email,
      displayName: displayName
    });
    
    await user.save();

    // Generate JWT token
    const token = generateToken(firebaseUser);

    res.status(201).json({
      success: true,
      message: "User registered successfully",
      data: {
        user: user.toJSON(),
        token: token
      }
    });
  } catch (error) {
    console.error("Registration error:", error);
    res.status(400);
    
    // Handle Firebase Auth errors
    if (error.code === "auth/email-already-in-use") {
      throw new Error("Email already registered");
    } else if (error.code === "auth/weak-password") {
      throw new Error("Password is too weak");
    } else if (error.code === "auth/invalid-email") {
      throw new Error("Invalid email address");
    } else {
      throw new Error(error.message || "Registration failed");
    }
  }
});

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
const loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  // Validation
  if (!email || !password) {
    res.status(400);
    throw new Error("Please provide email and password");
  }

  try {
    // Sign in with Firebase Auth
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const firebaseUser = userCredential.user;

    // Get user data from Firestore
    const user = await User.findById(firebaseUser.uid);

    // Generate JWT token
    const token = generateToken(firebaseUser);

    // Set cookie
    res.cookie("authentication_token", token, getCookieOptions());

    res.status(200).json({
      success: true,
      message: "Login successful",
      data: {
        user: user ? user.toJSON() : {
          uid: firebaseUser.uid,
          email: firebaseUser.email,
          displayName: firebaseUser.displayName
        },
        token: token
      }
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(401);
    
    // Handle Firebase Auth errors
    if (error.code === "auth/user-not-found") {
      throw new Error("No account found with this email");
    } else if (error.code === "auth/wrong-password") {
      throw new Error("Incorrect password");
    } else if (error.code === "auth/invalid-email") {
      throw new Error("Invalid email address");
    } else if (error.code === "auth/too-many-requests") {
      throw new Error("Too many failed attempts. Please try again later");
    } else {
      throw new Error("Invalid credentials");
    }
  }
});

// @desc    Logout user
// @route   POST /api/auth/logout
// @access  Private
const logoutUser = asyncHandler(async (req, res) => {
  try {
    // Sign out from Firebase
    await signOut(auth);
    
    // Clear cookie
    res.clearCookie("authentication_token");

    res.status(200).json({
      success: true,
      message: "Logout successful"
    });
  } catch (error) {
    console.error("Logout error:", error);
    res.status(500);
    throw new Error("Logout failed");
  }
});

// @desc    Get current user
// @route   GET /api/auth/me
// @access  Private
const getCurrentUser = asyncHandler(async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);
    
    res.status(200).json({
      success: true,
      data: {
        user: user ? user.toJSON() : req.user
      }
    });
  } catch (error) {
    console.error("Get current user error:", error);
    res.status(500);
    throw new Error("Failed to get user data");
  }
});

module.exports = {
  registerUser,
  loginUser,
  logoutUser,
  getCurrentUser
};