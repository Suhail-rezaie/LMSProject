import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import Footer from "../components/Footer";
import Navbar from "../components/Navbar";
import axiosInstance from "../axiosInstance";
import { FiLoader, FiCheckCircle, FiXCircle, FiArrowLeft, FiArrowRight } from "react-icons/fi";

const TakeQuiz = () => {
  const { quizId } = useParams();
  const [quiz, setQuiz] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [showResults, setShowResults] = useState(false);

  useEffect(() => {
    const fetchQuiz = async () => {
      try {
        setLoading(true);
        const response = await axiosInstance.get(`/api/quizzes/${quizId}`);
        const data = response.data;
        setQuiz(data);
        setAnswers(new Array(data.questions.length).fill(""));
        setLoading(false);
      } catch (error) {
        console.error("Error fetching quiz:", error);
        setError("Failed to load quiz. Please try again later.");
        setLoading(false);
      }
    };

    fetchQuiz();
  }, [quizId]);

  const handleAnswerChange = (qIndex, event) => {
    const newAnswers = [...answers];
    newAnswers[qIndex] = event.target.value;
    setAnswers(newAnswers);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    
    try {
      let correctAnswers = 0;
      quiz.questions.forEach((q, qIndex) => {
        if (q.correctAnswer === answers[qIndex]) {
          correctAnswers += 1;
        }
      });
      setResult(correctAnswers);
      setShowResults(true);
    } catch (error) {
      console.error("Error submitting quiz:", error);
      setError("Failed to submit quiz. Please try again.");
    }
  };

  const handleNext = (event) => {
    // Prevent any default action or event bubbling
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }
    
    if (currentQuestion < quiz.questions.length - 1) {
      setCurrentQuestion(prev => prev + 1);
    }
  };

  const handlePrevious = (event) => {
    // Prevent any default action or event bubbling
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }
    
    if (currentQuestion > 0) {
      setCurrentQuestion(prev => prev - 1);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
        <Navbar />
        <div className="flex-grow flex items-center justify-center">
          <div className="text-center">
            <FiLoader className="animate-spin text-purple-600 mx-auto mb-4" size={32} />
            <p className="text-gray-600 dark:text-gray-400">Loading quiz...</p>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
        <Navbar />
        <div className="flex-grow flex items-center justify-center">
          <div className="text-center bg-red-50 dark:bg-red-900/20 p-8 rounded-xl shadow-lg">
            <FiXCircle className="text-red-600 mx-auto mb-4" size={32} />
            <p className="text-red-600 dark:text-red-400 mb-4">{error}</p>
            <button 
              onClick={() => window.location.reload()} 
              className="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
            >
              Try Again
            </button>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  if (!quiz) {
    return (
      <div className="flex flex-col min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
        <Navbar />
        <div className="flex-grow flex items-center justify-center">
          <div className="text-center">
            <FiXCircle className="text-gray-600 dark:text-gray-400 mx-auto mb-4" size={32} />
            <p className="text-gray-600 dark:text-gray-400">Quiz not found</p>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
      <Navbar />
      
      <main className="flex-grow mt-16 py-10">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl overflow-hidden">
            {/* Quiz Header */}
            <div className="bg-gradient-to-r from-purple-600 to-indigo-600 p-6 text-white">
              <h1 className="text-2xl font-bold mb-2">{quiz.title}</h1>
              <p className="text-purple-100">Question {currentQuestion + 1} of {quiz.questions.length}</p>
            </div>

            {/* Quiz Content */}
            <div className="p-6">
              {!showResults ? (
                <div>
                  <div className="mb-8">
                    <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
                      {quiz.questions[currentQuestion].question}
                    </h2>
                    <div className="space-y-4">
                      {quiz.questions[currentQuestion].options.map((option, oIndex) => (
                        <label
                          key={oIndex}
                          className={`flex items-center p-4 rounded-lg border-2 cursor-pointer transition-all ${
                            answers[currentQuestion] === option
                              ? "border-purple-600 bg-purple-50 dark:bg-purple-900/20"
                              : "border-gray-200 dark:border-gray-700 hover:border-purple-300 dark:hover:border-purple-700"
                          }`}
                        >
                          <input
                            type="radio"
                            name={`question-${currentQuestion}`}
                            value={option}
                            checked={answers[currentQuestion] === option}
                            onChange={(e) => handleAnswerChange(currentQuestion, e)}
                            className="form-radio text-purple-600 dark:text-purple-400"
                          />
                          <span className="ml-3 text-gray-700 dark:text-gray-300">
                            {option}
                          </span>
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Navigation Buttons */}
                  <div className="flex justify-between items-center">
                    <button
                      type="button"
                      onClick={handlePrevious}
                      disabled={currentQuestion === 0}
                      className={`flex items-center px-4 py-2 rounded-lg transition-all ${
                        currentQuestion === 0
                          ? "text-gray-400 cursor-not-allowed"
                          : "text-purple-600 hover:text-purple-700 dark:text-purple-400 dark:hover:text-purple-300"
                      }`}
                    >
                      <FiArrowLeft className="mr-2" />
                      Previous
                    </button>

                    {currentQuestion === quiz.questions.length - 1 ? (
                      <button
                        type="button"
                        onClick={handleSubmit}
                        className="px-6 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-lg hover:from-purple-700 hover:to-indigo-700 transition-all"
                      >
                        Submit Quiz
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={handleNext}
                        className="flex items-center px-4 py-2 text-purple-600 hover:text-purple-700 dark:text-purple-400 dark:hover:text-purple-300 transition-all"
                      >
                        Next
                        <FiArrowRight className="ml-2" />
                      </button>
                    )}
                  </div>
                </div>
              ) : (
                <div className="text-center py-8">
                  <FiCheckCircle className="text-green-500 mx-auto mb-4" size={48} />
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                    Quiz Complete!
                  </h2>
                  <p className="text-xl text-gray-600 dark:text-gray-400 mb-8">
                    You scored {result} out of {quiz.questions.length} questions correctly.
                  </p>
                  <div className="flex justify-center space-x-4">
                    <button
                      onClick={() => {
                        setShowResults(false);
                        setCurrentQuestion(0);
                        setAnswers(new Array(quiz.questions.length).fill(""));
                      }}
                      className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-all"
                    >
                      Retake Quiz
                    </button>
                    <Link
                      to="/quizzes"
                      className="px-6 py-2 bg-gray-200 text-gray-700 dark:bg-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-all"
                    >
                      Back to Quizzes
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
};

export default TakeQuiz;
