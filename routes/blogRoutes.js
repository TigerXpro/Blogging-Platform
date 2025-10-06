const express = require("express");
const { protect } = require("../middleware/auth");
const upload = require("../config/multer");
const {
  getAllBlogs,
  getBlogById,
  createBlog,
  updateBlog,
  deleteBlog,
  likeBlog,
  addComment,
  getUserBlogs
} = require("../controllers/blogController");

const router = express.Router();

router.get("/", getAllBlogs);
router.get("/user/:userId", getUserBlogs);
router.get("/:id", getBlogById);
router.post("/", protect, upload.single("media"), createBlog);
router.put("/:id", protect, upload.single("media"), updateBlog);
router.delete("/:id", protect, deleteBlog);
router.post("/:id/like", protect, likeBlog);
router.post("/:id/comment", protect, addComment);

module.exports = router;