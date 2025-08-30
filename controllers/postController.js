const Post = require("../models/Blog");

// Yeni blog ekle
const createPost = async (req, res) => {
  const { title, content, imageUrl } = req.body;
  const post = await Post.create({
    title,
    content,
    author: req.user._id,
    imageUrl,
  });
  res.status(201).json(post);
};

// Tüm postları getir
const getPosts = async (req, res) => {
  const posts = await Post.find().populate("author", "name email");
  res.json(posts);
};

// Tek postu getir
const getPostById = async (req, res) => {
  const post = await Post.findById(req.params.id).populate(
    "author",
    "name email"
  );
  if (!post) return res.status(404).json({ message: "Post bulunamadı" });
  res.json(post);
};

// Yoruma ekle
const addComment = async (req, res) => {
  const { text } = req.body;
  const post = await Post.findById(req.params.id);
  if (!post) return res.status(404).json({ message: "Post bulunamadı" });

  post.comments.push({ text, author: req.user._id });
  await post.save();
  res.status(201).json(post);
};

module.exports = { createPost, getPosts, getPostById, addComment };
