import React, { useState, useEffect } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import axiosInstance from '../axiosInstance';
import Topbar from "../components/Topbar"
import Sidebar from "../components/Sidebar";
import * as XLSX from 'xlsx';

const CreateQuiz = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const params = useParams();
  const [title, setTitle] = useState("");
  const [questions, setQuestions] = useState([
    { question: "", options: ["", "", "", ""], correctAnswer: "" },
  ]);
  const [tutorials, setTutorials] = useState([]);
  const [selectedTutorial, setSelectedTutorial] = useState("");
  const [error, setError] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [quizId, setQuizId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [importError, setImportError] = useState("");
  const [successMessage, setSuccessMessage] = useState(null);

  useEffect(() => {
    const fetchTutorials = async () => {
      try {
        const response = await axiosInstance.get("/api/tutorials");
        if (response.data && Array.isArray(response.data.data)) {
          setTutorials(response.data.data);
        } else if (Array.isArray(response.data)) {
          setTutorials(response.data);
        } else {
          console.warn("[CreateQuiz] Tutorials response not in expected format:", response.data);
          setTutorials([]);
        }
      } catch (error) {
        console.error("Error fetching tutorials:", error);
        setError("Failed to load tutorials. Please try again later.");
      }
    };

    fetchTutorials();
  }, []);

  useEffect(() => {
    if (location.state && location.state.quiz) {
      const { quiz } = location.state;
      setTitle(quiz.title || "");
      setQuestions(quiz.questions || [{ question: "", options: ["", "", "", ""], correctAnswer: "" }]);
      setSelectedTutorial(quiz.tutorial || "");
      setIsEditing(true);
      setQuizId(quiz._id || null);
    }
  }, [location.state]);

  const handleQuestionChange = (index, event) => {
    const newQuestions = [...questions];
    newQuestions[index][event.target.name] = event.target.value;
    setQuestions(newQuestions);
  };

  const handleOptionChange = (qIndex, oIndex, event) => {
    const newQuestions = [...questions];
    newQuestions[qIndex].options[oIndex] = event.target.value;
    setQuestions(newQuestions);
  };

  const handleCorrectAnswerChange = (qIndex, event) => {
    const newQuestions = [...questions];
    newQuestions[qIndex].correctAnswer = event.target.value;
    setQuestions(newQuestions);
  };

  const addQuestion = () => {
    setQuestions([
      ...questions,
      { question: "", options: ["", "", "", ""], correctAnswer: "" },
    ]);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError(null);
    setSuccessMessage(null);

    if (questions.length === 0) {
      setError("Please add at least one question.");
      return;
    }

    const quizData = { title, questions, tutorial: selectedTutorial };

    try {
      setLoading(true);
      setProgress(0);

      const progressInterval = setInterval(() => {
        setProgress((prev) => (prev < 90 ? prev + 10 : prev));
      }, 100);

      let response;
      if (isEditing) {
        response = await axiosInstance.put(`/api/quizzes/${quizId}`, quizData);
        setSuccessMessage("Quiz updated successfully!");
      } else {
        response = await axiosInstance.post("/api/quizzes", quizData);
        setSuccessMessage("Quiz created successfully!");
      }

      clearInterval(progressInterval);
      setProgress(100);
      
      navigate("/admin");
    } catch (error) {
      console.error("Error saving quiz:", error);
      setError(error.response?.data?.message || "Failed to save quiz.");
    } finally {
      setLoading(false);
      setProgress(0);
    }
  };

  const handleDelete = async () => {
    try {
      setLoading(true);
      setProgress(0);

      const progressInterval = setInterval(() => {
        setProgress((prev) => (prev < 90 ? prev + 10 : prev));
      }, 100);

      const response = await fetch(`http://localhost:8000/api/quizzes/${quizId}`, {
        method: "DELETE",
      });

      clearInterval(progressInterval);
      setProgress(100);

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Server error: ${response.status} - ${errorText}`);
      }

      alert("Quiz deleted successfully!");
      navigate("/admin/create-quiz");
    } catch (error) {
      console.error("Error deleting quiz:", error);
      setError("Failed to delete quiz. Please check the console for details.");
    } finally {
      setLoading(false);
      setProgress(0);
    }
  };

  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const data = new Uint8Array(e.target.result);
      const workbook = XLSX.read(data, { type: 'array' });
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];
      const json = XLSX.utils.sheet_to_json(worksheet);

      try {
        const importedQuizzes = json.map(row => ({
          question: row.Question || "",
          options: [
            row.Option1 || "",
            row.Option2 || "",
            row.Option3 || "",
            row.Option4 || ""
          ],
          correctAnswer: row.CorrectAnswer || ""
        }));

        setQuestions(importedQuizzes);
        setImportError("");
      } catch (error) {
        console.error("Error parsing Excel file:", error);
        setImportError("Invalid file format. Please check the Excel file structure.");
      }
    };
    reader.readAsArrayBuffer(file);
  };

  return (
    <div className="flex flex-col md:flex-row h-screen">
      {/* Progress Bar */}
      {loading && (
        <div className="fixed top-0 left-0 w-full z-50 bg-white dark:bg-gray-900 shadow-md">
          <div className="w-full bg-gray-300 dark:bg-gray-700 h-2.5">
            <div
              className="bg-purple-600 dark:bg-purple-400 h-2.5 rounded-full transition-all duration-100"
              style={{ width: `${progress}%` }}
            ></div>
          </div>
        </div>
      )}

      {/* Sidebar */}
      <Sidebar />

      {/* Main Content */}
      <div className="flex-1 p-6 overflow-auto">
        {/* Topbar */}
        <Topbar />

        <div className="p-6 bg-gray-100 dark:bg-gray-900 text-gray-900 dark:text-white py-12 shadow-lg transition-all duration-300">
          <h2 className="text-2xl font-bold mb-6">
            {isEditing ? "Edit Quiz" : "Create Quiz"}
          </h2>
          {error && <div className="text-red-500 mb-4">{error}</div>}
          {successMessage && <div className="text-green-500 mb-4">{successMessage}</div>}
          <div className="mb-6">
            <label className="block text-gray-700 dark:text-gray-300 font-bold mb-2">
              Import from Excel:
            </label>
            <div className="flex items-center">
              <input
                type="file"
                accept=".xlsx, .xls"
                onChange={handleFileUpload}
                className="mr-2"
              />
              <span className="text-sm text-gray-600 dark:text-gray-400">
                (Format: Question, Option1, Option2, Option3, Option4, CorrectAnswer)
              </span>
            </div>
            {importError && <div className="text-red-500 mt-2">{importError}</div>}
          </div>
          <form onSubmit={handleSubmit}>
            <div className="mb-4">
              <label className="block text-gray-700 dark:text-gray-300 font-bold mb-2">
                Title:
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-300"
              />
            </div>
            <div className="mb-4">
              <label className="block text-gray-700 dark:text-gray-300 font-bold mb-2">
                Tutorial:
              </label>
              <select
                value={selectedTutorial || ""}
                onChange={(e) => setSelectedTutorial(e.target.value)}
                required
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-300"
              >
                <option value="" disabled>
                  Select a tutorial
                </option>
                {tutorials.map((tutorial) => (
                  <option key={tutorial._id} value={tutorial._id}>
                    {tutorial.title}
                  </option>
                ))}
              </select>
            </div>
            {questions.map((q, qIndex) => (
              <div key={qIndex} className="mb-6">
                <label className="block text-gray-700 dark:text-gray-300 font-bold mb-2">
                  Question {qIndex + 1}:
                </label>
                <input
                  type="text"
                  name="question"
                  value={q.question}
                  onChange={(e) => handleQuestionChange(qIndex, e)}
                  required
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-300 mb-4"
                />
                {q.options.map((option, oIndex) => (
                  <div key={oIndex} className="mb-4">
                    <label className="block text-gray-700 dark:text-gray-300 font-bold mb-2">
                      Option {oIndex + 1}:
                    </label>
                    <input
                      type="text"
                      value={option}
                      onChange={(e) => handleOptionChange(qIndex, oIndex, e)}
                      required
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-300"
                    />
                  </div>
                ))}
                <label className="block text-gray-700 dark:text-gray-300 font-bold mb-2">
                  Correct Answer:
                </label>
                <select
                  value={q.correctAnswer || ""}
                  onChange={(e) => handleCorrectAnswerChange(qIndex, e)}
                  required
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-300"
                >
                  <option value="" disabled>
                    Select the correct answer
                  </option>
                  {q.options.map((option, oIndex) => (
                    <option key={oIndex} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </div>
            ))}
            <button
              type="button"
              onClick={addQuestion}
              className="bg-blue-500 text-white px-4 py-2 rounded-md hover:bg-blue-600 transition duration-200"
            >
              Add Question
            </button>
            <button
              type="submit"
              className="bg-green-500 text-white px-4 py-2 rounded-md hover:bg-green-600 transition duration-200 ml-4"
            >
              {isEditing ? "Update Quiz" : "Create Quiz"}
            </button>
            {isEditing && (
              <button
                type="button"
                className="bg-red-500 text-white px-4 py-2 rounded-md hover:bg-red-600 transition duration-200 ml-4"
                onClick={handleDelete}
              >
                Delete Quiz
              </button>
            )}
          </form>
        </div>
      </div>
    </div>
  );
};

export default CreateQuiz;
