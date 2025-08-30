const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const jwt = require("jsonwebtoken");

const connectDB = require("./config/db");
const User = require("./models/User");
const Blog = require("./models/Blog");
const { optionalAuth } = require("./middleware/auth");

dotenv.config();
connectDB();

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (_req, res) => {
  res.json({ ok: true, service: "blog-api" });
});

app.post("/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: "Name, email, password gerekli" });
    }
    const exists = await User.findOne({ email });
    if (exists) return res.status(400).json({ message: "Email zaten kayıtlı" });

    const user = await User.create({ name, email, password });
    return res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
    });
  } catch (e) {
    console.error("Register error:", e);
    return res.status(500).json({ message: "Server error" });
  }
});

app.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ message: "Geçersiz email veya şifre" });
    }
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: "30d",
    });
    return res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      token,
    });
  } catch (e) {
    console.error("Login error:", e);
    return res.status(500).json({ message: "Server error" });
  }
});

app.get("/blogs", async (_req, res) => {
  try {
    const blogs = await Blog.find().sort({ createdAt: -1 });
    return res.json(blogs);
  } catch (e) {
    console.error("Get blogs error:", e);
    return res.status(500).json({ message: "Server error" });
  }
});

app.post("/blogs", optionalAuth, async (req, res) => {
  try {
    let { title, content, author } = req.body;

    if (!title || !content) {
      return res.status(400).json({ message: "Title ve content gerekli" });
    }

    if (req.user) {
      author = req.user.name;
      const blog = await Blog.create({
        title,
        content,
        author,
        authorId: req.user._id,
      });
      return res.status(201).json(blog);
    } else {
      if (!author)
        return res
          .status(400)
          .json({ message: "Author gerekli (veya token yolla)" });
      const blog = await Blog.create({ title, content, author });
      return res.status(201).json(blog);
    }
  } catch (e) {
    console.error("Create blog error:", e);
    return res.status(500).json({ message: "Server error" });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
