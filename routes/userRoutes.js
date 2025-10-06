const express = require("express");
const { protect } = require("../middleware/auth");
const {
  getUserProfile,
  updateUserProfile,
  getUserBlogs,
  deleteUser
} = require("../controllers/userController");

const router = express.Router();

router.get("/:id", getUserProfile);
router.put("/:id", protect, updateUserProfile);
router.get("/:id/blogs", getUserBlogs);
router.delete("/:id", protect, deleteUser);

module.exports = router;