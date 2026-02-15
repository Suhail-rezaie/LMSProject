const express = require("express");
const router = express.Router();
const Tutorial = require("../models/Tutorial");
const mongoose = require("mongoose");
const { isValidObjectId } = mongoose;

/**
 * @route   POST /api/tutorials
 * @desc    Create a new tutorial
 * @access  Public
 */
router.post("/", async (req, res) => {
  try {
    const { title, description, subtitles } = req.body;
    
    // Validate required fields
    if (!title) {
      return res.status(400).json({ 
        success: false, 
        message: "Title is required" 
      });
    }
    
    // Generate slug from title
    const slug = title
      .toLowerCase()
      .replace(/[^\w\s-]/g, '')
      .replace(/[\s_-]+/g, '-')
      .replace(/^-+|-+$/g, '');
    
    // Create new tutorial
    const newTutorial = new Tutorial({
      title,
      slug,
      description,
      subtitles: subtitles || [],
      status: 'published',
      isPublic: true
    });
    
    const savedTutorial = await newTutorial.save();
    
    res.status(201).json({
      success: true,
      message: "Tutorial created successfully",
      data: savedTutorial
    });
  } catch (error) {
    console.error("Error creating tutorial:", error);
    res.status(500).json({
      success: false,
      message: "Server error while creating tutorial",
      error: error.message
    });
  }
});

/**
 * @route   GET /api/tutorials
 * @desc    Get all tutorials
 * @access  Public
 */
router.get("/", async (req, res) => {
  try {
    const tutorials = await Tutorial.find()
      .sort({ createdAt: -1 })
      .populate('author', 'username email');
    
    res.status(200).json({
      success: true,
      count: tutorials.length,
      data: tutorials
    });
  } catch (error) {
    console.error("Error fetching tutorials:", error);
    res.status(500).json({
      success: false,
      message: "Server error while fetching tutorials",
      error: error.message
    });
  }
});

/**
 * @route   GET /api/tutorials/:id
 * @desc    Get a single tutorial by ID or slug
 * @access  Public
 */
router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    let tutorial;
    
    // Check if id is ObjectId or slug
    if (isValidObjectId(id)) {
      tutorial = await Tutorial.findById(id)
        .populate('author', 'username email')
        .lean();
    } else {
      tutorial = await Tutorial.findOne({ slug: id })
        .populate('author', 'username email')
        .lean();
    }
    
    if (!tutorial) {
      return res.status(404).json({ 
        success: false, 
        message: "Tutorial not found" 
      });
    }

    // Flatten the topics array for easier navigation
    const allTopics = tutorial.subtitles.flatMap(subtitle => 
      subtitle.topics.map(topic => ({
        ...topic,
        subtitleId: subtitle._id,
        subtitleName: subtitle.name
      }))
    );

    // Add the flattened topics to the tutorial object
    tutorial.allTopics = allTopics;

    // Increment view count
    await Tutorial.findByIdAndUpdate(tutorial._id, { 
      $inc: { viewCount: 1 } 
    });

    res.status(200).json({
      success: true,
      data: tutorial
    });
  } catch (error) {
    console.error("Error fetching tutorial:", error);
    res.status(500).json({
      success: false,
      message: "Server error while fetching tutorial",
      error: error.message
    });
  }
});

/**
 * @route   PUT /api/tutorials/:id
 * @desc    Update a tutorial
 * @access  Public
 */
router.put("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;
    
    // Find and update tutorial
    const updatedTutorial = await Tutorial.findByIdAndUpdate(
      id,
      updates,
      { new: true, runValidators: true }
    );
    
    if (!updatedTutorial) {
      return res.status(404).json({ 
        success: false, 
        message: "Tutorial not found" 
      });
    }
    
    res.status(200).json({
      success: true,
      message: "Tutorial updated successfully",
      data: updatedTutorial
    });
  } catch (error) {
    console.error("Error updating tutorial:", error);
    res.status(500).json({
      success: false,
      message: "Server error while updating tutorial",
      error: error.message
    });
  }
});

/**
 * @route   DELETE /api/tutorials/:id
 * @desc    Delete a tutorial
 * @access  Public
 */
router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    
    // Find and delete tutorial
    const deletedTutorial = await Tutorial.findByIdAndDelete(id);
    
    if (!deletedTutorial) {
      return res.status(404).json({ 
        success: false, 
        message: "Tutorial not found" 
      });
    }
    
    res.status(200).json({
      success: true,
      message: "Tutorial deleted successfully"
    });
  } catch (error) {
    console.error("Error deleting tutorial:", error);
    res.status(500).json({
      success: false,
      message: "Server error while deleting tutorial",
      error: error.message
    });
  }
});

/**
 * @route   GET /api/tutorials/:id/topics
 * @desc    Get all topics for a tutorial
 * @access  Public
 */
router.get("/:id/topics", async (req, res) => {
  try {
    const { id } = req.params;
    const tutorial = await Tutorial.findById(id)
      .select('subtitles')
      .lean();

    if (!tutorial) {
      return res.status(404).json({ 
        success: false, 
        message: "Tutorial not found" 
      });
    }

    // Flatten the topics array
    const allTopics = tutorial.subtitles.flatMap(subtitle => 
      subtitle.topics.map(topic => ({
        ...topic,
        subtitleId: subtitle._id,
        subtitleName: subtitle.name
      }))
    );

    res.status(200).json({
      success: true,
      data: allTopics
    });
  } catch (error) {
    console.error("Error fetching topics:", error);
    res.status(500).json({
      success: false,
      message: "Server error while fetching topics",
      error: error.message
    });
  }
});

/**
 * @route   GET /api/tutorials/:id/topics/:topicId
 * @desc    Get a single topic by ID
 * @access  Public
 */
router.get("/:id/topics/:topicId", async (req, res) => {
  try {
    const { id, topicId } = req.params;
    const tutorial = await Tutorial.findById(id)
      .select('subtitles')
      .lean();

    if (!tutorial) {
      return res.status(404).json({ 
        success: false, 
        message: "Tutorial not found" 
      });
    }

    // Find the topic across all subtitles
    let foundTopic = null;
    for (const subtitle of tutorial.subtitles) {
      const topic = subtitle.topics.find(t => t._id.toString() === topicId);
      if (topic) {
        foundTopic = {
          ...topic,
          subtitleId: subtitle._id,
          subtitleName: subtitle.name
        };
        break;
      }
    }

    if (!foundTopic) {
      return res.status(404).json({ 
        success: false, 
        message: "Topic not found" 
      });
    }

    res.status(200).json({
      success: true,
      data: foundTopic
    });
  } catch (error) {
    console.error("Error fetching topic:", error);
    res.status(500).json({
      success: false,
      message: "Server error while fetching topic",
      error: error.message
    });
  }
});

module.exports = router;