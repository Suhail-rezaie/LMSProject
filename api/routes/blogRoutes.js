const express = require("express");
const Blog = require("../models/Blog.js");
const multer = require("multer");
const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  },
});

const upload = multer({ storage });

// Create Blog
router.post("/", upload.single("image"), async (req, res) => {
  try {
    const { title, description, content } = req.body; // Extract data from the request body
    const imageUrl = req.file ? `http://localhost:8000/uploads/${req.file.filename}` : null;

    // Create a new blog
    const newBlog = new Blog({ title, description, content, imageUrl });
    await newBlog.save();

    res.status(201).json({ message: "Blog created successfully", blog: newBlog });
  } catch (error) {
    console.error("Error creating blog:", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
});

// Fetch All Blogs
router.get("/", async (req, res) => {
  try {
    const blogs = await Blog.find();
    res.json(blogs);
  } catch (error) {
    console.error("Error fetching blogs:", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
});

// Fetch Single Blog
router.get("/:id", async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);
    if (!blog) return res.status(404).json({ message: "Blog not found" });
    res.json(blog);
  } catch (error) {
    console.error("Error fetching blog:", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
});

// Update Blog
router.put("/:id", upload.single("image"), async (req, res) => {
  try {
    const { title, description, content } = req.body;
    const imageUrl = req.file ? `http://localhost:8000/uploads/${req.file.filename}` : req.body.imageUrl;

    const updatedData = { title, description, content, imageUrl };

    const blog = await Blog.findByIdAndUpdate(req.params.id, updatedData, { new: true });
    if (!blog) return res.status(404).json({ message: "Blog not found" });

    res.json({ message: "Blog updated successfully", blog });
  } catch (error) {
    console.error("Error updating blog:", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
});

// Delete Blog
router.delete("/:id", async (req, res) => {
  try {
    const blog = await Blog.findByIdAndDelete(req.params.id);
    if (!blog) return res.status(404).json({ message: "Blog not found" });
    res.json({ message: "Blog deleted successfully" });
  } catch (error) {
    console.error("Error deleting blog:", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
});

module.exports = router;