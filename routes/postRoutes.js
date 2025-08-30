const express = require("express");
const {
  createPost,
  getPosts,
  getPostById,
  addComment,
} = require("../controllers/postController");
const { protect } = require("../middleware/authMiddleware");
const router = express.Router();

router.route("/").get(getPosts).post(protect, createPost);

router.route("/:id").get(getPostById);

router.route("/:id/comments").post(protect, addComment);

module.exports = router;
