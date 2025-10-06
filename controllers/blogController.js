const asyncHandler = require("express-async-handler");
const { ref, uploadBytes, getDownloadURL } = require("firebase/storage");
const { storage } = require("../config/database");
const Blog = require("../models/blogModel");
const { generateFileName } = require("../utils/helpers");

// @desc    Get all blog posts
// @route   GET /api/blogs
// @access  Public
const getAllBlogs = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;

  try {
    const blogs = await Blog.findAll(page, limit);
    
    res.status(200).json({
      success: true,
      count: blogs.length,
      page: page,
      data: blogs.map(blog => blog.toJSON())
    });
  } catch (error) {
    console.error("Get blogs error:", error);
    res.status(500);
    throw new Error("Failed to fetch blogs");
  }
});

// @desc    Get single blog post
// @route   GET /api/blogs/:id
// @access  Public
const getBlogById = asyncHandler(async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);

    if (!blog) {
      res.status(404);
      throw new Error("Blog post not found");
    }

    res.status(200).json({
      success: true,
      data: blog.toJSON()
    });
  } catch (error) {
    console.error("Get blog error:", error);
    if (error.message === "Blog post not found") {
      res.status(404);
      throw error;
    }
    res.status(500);
    throw new Error("Failed to fetch blog post");
  }
});

// @desc    Create new blog post
// @route   POST /api/blogs
// @access  Private
const createBlog = asyncHandler(async (req, res) => {
  const { title, content, tags } = req.body;

  // Validation
  if (!title || !content) {
    res.status(400);
    throw new Error("Please provide title and content");
  }

  try {
    let mediaUrl = null;
    let mediaType = null;

    // Handle file upload if present
    if (req.file) {
      const fileName = generateFileName(req.file.originalname);
      const storageRef = ref(storage, `blog-media/${fileName}`);
      
      // Upload file to Firebase Storage
      const snapshot = await uploadBytes(storageRef, req.file.buffer, {
        contentType: req.file.mimetype
      });
      
      // Get download URL
      mediaUrl = await getDownloadURL(snapshot.ref);
      mediaType = req.file.mimetype.startsWith("image/") ? "image" : "video";
    }

    // Create blog instance
    const blog = new Blog({
      title,
      content,
      tags: tags ? tags.split(',').map(tag => tag.trim()) : [],
      author: req.user.userId,
      authorEmail: req.user.email,
      authorDisplayName: req.user.displayName,
      mediaUrl,
      mediaType
    });

    // Save to database
    await blog.save();

    res.status(201).json({
      success: true,
      message: "Blog post created successfully",
      data: blog.toJSON()
    });
  } catch (error) {
    console.error("Create blog error:", error);
    res.status(500);
    throw new Error("Failed to create blog post");
  }
});

// @desc    Update blog post
// @route   PUT /api/blogs/:id
// @access  Private
const updateBlog = asyncHandler(async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);

    if (!blog) {
      res.status(404);
      throw new Error("Blog post not found");
    }

    // Check if user owns the blog post
    if (blog.author !== req.user.userId) {
      res.status(403);
      throw new Error("Not authorized to update this blog post");
    }

    const { title, content, tags } = req.body;
    const updateData = {};

    if (title) updateData.title = title;
    if (content) updateData.content = content;
    if (tags) updateData.tags = tags.split(',').map(tag => tag.trim());

    // Handle new file upload
    if (req.file) {
      const fileName = generateFileName(req.file.originalname);
      const storageRef = ref(storage, `blog-media/${fileName}`);
      
      const snapshot = await uploadBytes(storageRef, req.file.buffer, {
        contentType: req.file.mimetype
      });
      
      updateData.mediaUrl = await getDownloadURL(snapshot.ref);
      updateData.mediaType = req.file.mimetype.startsWith("image/") ? "image" : "video";
    }

    // Update blog
    await blog.update(updateData);

    res.status(200).json({
      success: true,
      message: "Blog post updated successfully",
      data: blog.toJSON()
    });
  } catch (error) {
    console.error("Update blog error:", error);
    if (error.message.includes("not found") || error.message.includes("Not authorized")) {
      res.status(error.message.includes("not found") ? 404 : 403);
      throw error;
    }
    res.status(500);
    throw new Error("Failed to update blog post");
  }
});

// @desc    Delete blog post
// @route   DELETE /api/blogs/:id
// @access  Private
const deleteBlog = asyncHandler(async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);

    if (!blog) {
      res.status(404);
      throw new Error("Blog post not found");
    }

    // Check if user owns the blog post
    if (blog.author !== req.user.userId) {
      res.status(403);
      throw new Error("Not authorized to delete this blog post");
    }

    await blog.delete();

    res.status(200).json({
      success: true,
      message: "Blog post deleted successfully"
    });
  } catch (error) {
    console.error("Delete blog error:", error);
    if (error.message.includes("not found") || error.message.includes("Not authorized")) {
      res.status(error.message.includes("not found") ? 404 : 403);
      throw error;
    }
    res.status(500);
    throw new Error("Failed to delete blog post");
  }
});

// @desc    Like/Unlike blog post
// @route   POST /api/blogs/:id/like
// @access  Private
const likeBlog = asyncHandler(async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);

    if (!blog) {
      res.status(404);
      throw new Error("Blog post not found");
    }

    const isLiked = blog.likes.includes(req.user.userId);

    if (isLiked) {
      await blog.removeLike(req.user.userId);
    } else {
      await blog.addLike(req.user.userId);
    }

    res.status(200).json({
      success: true,
      message: isLiked ? "Blog post unliked" : "Blog post liked",
      data: {
        likes: blog.likes.length,
        isLiked: !isLiked
      }
    });
  } catch (error) {
    console.error("Like blog error:", error);
    if (error.message === "Blog post not found") {
      res.status(404);
      throw error;
    }
    res.status(500);
    throw new Error("Failed to like/unlike blog post");
  }
});

// @desc    Add comment to blog post
// @route   POST /api/blogs/:id/comment
// @access  Private
const addComment = asyncHandler(async (req, res) => {
  const { content } = req.body;

  if (!content || !content.trim()) {
    res.status(400);
    throw new Error("Please provide comment content");
  }

  try {
    const blog = await Blog.findById(req.params.id);

    if (!blog) {
      res.status(404);
      throw new Error("Blog post not found");
    }

    const comment = await blog.addComment({
      content: content.trim(),
      author: req.user.userId,
      authorEmail: req.user.email,
      authorDisplayName: req.user.displayName
    });

    res.status(201).json({
      success: true,
      message: "Comment added successfully",
      data: comment
    });
  } catch (error) {
    console.error("Add comment error:", error);
    if (error.message === "Blog post not found") {
      res.status(404);
      throw error;
    }
    res.status(500);
    throw new Error("Failed to add comment");
  }
});

// @desc    Get user's blog posts
// @route   GET /api/blogs/user/:userId
// @access  Public
const getUserBlogs = asyncHandler(async (req, res) => {
  try {
    const blogs = await Blog.findByAuthor(req.params.userId);
    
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

module.exports = {
  getAllBlogs,
  getBlogById,
  createBlog,
  updateBlog,
  deleteBlog,
  likeBlog,
  addComment,
  getUserBlogs
};