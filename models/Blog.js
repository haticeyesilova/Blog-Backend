const mongoose = require("mongoose");

const commentSchema = new mongoose.Schema(
  {
    text: { type: String, required: true },
    author: { type: String, required: true }, // basit tutuyoruz (isim)
    authorId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

const blogSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    content: { type: String, required: true },
    author: { type: String, required: true }, // token varsa user.name, yoksa body’den gelen
    authorId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    comments: [commentSchema],
    imageUrl: { type: String },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Blog", blogSchema);
