const asyncHandler = require("express-async-handler");
const User = require("../models/userModel");
const Blog = require("../models/blogModel");

// @desc    Get user profile
// @route   GET /api/users/:id
// @access  Public
const getUserProfile = asyncHandler(async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      res.status(404);
      throw new Error("User not found");
    }

    res.status(200).json({
      success: true,
      data: user.toJSON()
    });
  } catch (error) {
    console.error("Get user profile error:", error);
    if (error.message === "User not found") {
      res.status(404);
      throw error;
    }
    res.status(500);
    throw new Error("Failed to fetch user profile");
  }
});

// @desc    Update user profile
// @route   PUT /api/users/:id
// @access  Private
const updateUserProfile = asyncHandler(async (req, res) => {
  // Check if user is updating their own profile
  if (req.params.id !== req.user.userId) {
    res.status(403);
    throw new Error("Not authorized to update this profile");
  }

  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      res.status(404);
      throw new Error("User not found");
    }

    const { displayName, bio, location, website } = req.body;
    const updateData = {};

    if (displayName) updateData.displayName = displayName;
    if (bio !== undefined) updateData.bio = bio;
    if (location !== undefined) updateData.location = location;
    if (website !== undefined) updateData.website = website;

    await user.update(updateData);

    res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      data: user.toJSON()
    });
  } catch (error) {
    console.error("Update user profile error:", error);
    if (error.message.includes("not found") || error.message.includes("Not authorized")) {
      res.status(error.message.includes("not found") ? 404 : 403);
      throw error;
    }
    res.status(500);
    throw new Error("Failed to update profile");
  }
});

// @desc    Get user's blog posts
// @route   GET /api/users/:id/blogs
// @access  Public
const getUserBlogs = asyncHandler(async (req, res) => {
  try {
    const blogs = await Blog.findByAuthor(req.params.id);
    
    res.status(200).json({
      success: true,
      count: blogs.length,
      data: blogs.map(blog => blog.toJSON())
    });
  } catch (error) {
    console.error("Get user blogs error:", error);
    res.status(500);
    throw new Error("Failed to fetch user blogs");
  }
});

// @desc    Delete user account
// @route   DELETE /api/users/:id
// @access  Private
const deleteUser = asyncHandler(async (req, res) => {
  // Check if user is deleting their own account
  if (req.params.id !== req.user.userId) {
    res.status(403);
    throw new Error("Not authorized to delete this account");
  }

  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      res.status(404);
      throw new Error("User not found");
    }

    // Delete user's blogs first
    const userBlogs = await Blog.findByAuthor(req.params.id);
    for (const blog of userBlogs) {
      await blog.delete();
    }

    // Delete user
    await user.delete();

    res.status(200).json({
      success: true,
      message: "Account deleted successfully"
    });
  } catch (error) {
    console.error("Delete user error:", error);
    if (error.message.includes("not found") || error.message.includes("Not authorized")) {
      res.status(error.message.includes("not found") ? 404 : 403);
      throw error;
    }
    res.status(500);
    throw new Error("Failed to delete account");
  }
});

module.exports = {
  getUserProfile,
  updateUserProfile,
  getUserBlogs,
  deleteUser
};