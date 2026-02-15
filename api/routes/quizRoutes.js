const express = require("express");
const router = express.Router();
const Quiz = require("../models/Quiz");

// Create a new quiz
router.post("/", async (req, res) => {
  try {
    const quiz = new Quiz(req.body);
    await quiz.save();
    res.status(201).send(quiz);
  } catch (error) {
    res.status(400).send(error);
  }
});

// Get all quizzes
router.get("/", async (req, res) => {
  try {
    const quizzes = await Quiz.find().populate("tutorial");
    res.status(200).send(quizzes);
  } catch (error) {
    res.status(500).send(error);
  }
});

// Get a quiz by ID
router.get("/:id", async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id).populate("tutorial");
    if (!quiz) {
      return res.status(404).send();
    }
    res.status(200).send(quiz);
  } catch (error) {
    res.status(500).send(error);
  }
});

// Update a quiz by ID
router.put("/:id", async (req, res) => {
  try {
    const quizId = req.params.id;
    const updatedQuiz = await Quiz.findByIdAndUpdate(quizId, req.body, { new: true });
    if (!updatedQuiz) {
      return res.status(404).send('Quiz not found');
    }
    res.send(updatedQuiz);
  } catch (error) {
    res.status(500).send(error.message);
  }
});

// Delete a quiz by ID
router.delete("/:id", async (req, res) => {
  try {
    const quiz = await Quiz.findByIdAndDelete(req.params.id);
    if (!quiz) {
      return res.status(404).send();
    }
    res.status(200).send(quiz);
  } catch (error) {
    res.status(500).send(error);
  }
});

module.exports = router;