const express = require("express");
const router = express.Router();
const Example = require("../models/Example");

// ✅ Create a new example set
router.post("/", async (req, res) => {
  try {
    const { language, sections } = req.body;

    // Validate the request body
    if (!language || !sections || !Array.isArray(sections)) {
      return res.status(400).json({ message: "Invalid data format" });
    }

    const newExample = new Example({ language, sections });
    await newExample.save();
    res.status(201).json(newExample);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// ✅ Get all example sets
router.get("/", async (req, res) => {
  try {
    const examples = await Example.find();
    res.status(200).json(examples);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ✅ Get a single example set by ID
router.get("/:id", async (req, res) => {
  try {
    const example = await Example.findById(req.params.id);
    if (!example) return res.status(404).json({ message: "Example not found" });
    res.status(200).json(example);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ✅ Update an example set by ID
router.put("/:id", async (req, res) => {
  try {
    const { language, sections } = req.body;

    // Validate the request body
    if (!language || !sections || !Array.isArray(sections)) {
      return res.status(400).json({ message: "Invalid data format" });
    }

    const updatedExample = await Example.findByIdAndUpdate(req.params.id, { language, sections }, { new: true });
    if (!updatedExample) return res.status(404).json({ message: "Example not found" });
    res.status(200).json(updatedExample);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ✅ Delete an example set by ID
router.delete("/:id", async (req, res) => {
  try {
    const deletedExample = await Example.findByIdAndDelete(req.params.id);
    if (!deletedExample) return res.status(404).json({ message: "Example not found" });
    res.status(200).json({ message: "Example deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;