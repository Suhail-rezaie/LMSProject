import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import Footer from "../components/Footer";
import Navbar from "../components/Navbar";
import axiosInstance from "../axiosInstance";
import { FiAward, FiClock, FiSearch, FiLoader, FiBookOpen, FiFilter } from "react-icons/fi";

const QuizList = () => {
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [difficulty, setDifficulty] = useState("All");

  useEffect(() => {
    const fetchQuizzes = async () => {
      try {
        setLoading(true);
        setError(null); // Clear error at the start
        const response = await axiosInstance.get('/api/quizzes');
        
        // Check if the response data is an array, or nested within an object
        let quizzesData = [];
        if (Array.isArray(response.data)) {
          quizzesData = response.data;
        } else if (response.data && Array.isArray(response.data.data)) {
          // Handle common nesting like { data: [...] }
          quizzesData = response.data.data;
        } else if (response.data && Array.isArray(response.data.quizzes)) {
          // Handle common nesting like { quizzes: [...] }
          quizzesData = response.data.quizzes;
        } else {
          // Log a warning if the structure is unexpected
          console.warn("[QuizList] API response for /api/quizzes was not an array or expected object structure:", response.data);
        }

        setQuizzes(quizzesData); // Ensure we always set an array

      } catch (error) {
        console.error("Error fetching quizzes:", error);
        setError("Failed to load quizzes");
        setQuizzes([]); // Set empty array on error
      } finally {
        setLoading(false); // Ensure loading is set to false regardless of success/error
      }
    };

    fetchQuizzes();
  }, []);

  // Filter quizzes based on search term and difficulty
  // Make sure quizzes is always an array before filtering/mapping
  const filteredQuizzes = Array.isArray(quizzes) ? quizzes.filter(quiz => {
    const matchesSearch = quiz.title?.toLowerCase().includes(searchTerm.toLowerCase()) ?? false;
    const matchesDifficulty = difficulty === "All" || quiz.difficulty === difficulty;
    return matchesSearch && matchesDifficulty;
  }) : [];

  // Get unique difficulties
  const difficulties = Array.isArray(quizzes) ? ["All", ...new Set(quizzes.map(quiz => quiz.difficulty || "Medium"))] : ["All"];

  // Function to get color based on difficulty
  const getDifficultyColor = (diff) => {
    switch(diff?.toLowerCase()) {
      case "easy": return "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300";
      case "medium": return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300";
      case "hard": return "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300";
      default: return "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300";
    }
  };

  // Function to get estimated time to complete
  const getEstimatedTime = (questionsCount) => {
    const count = questionsCount || 10;
    const minutes = Math.ceil(count * 1.5); // Assuming 1.5 minutes per question
    return `${minutes} min`;
  };

  return (
    <div className="flex flex-col min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
      <Navbar />
      
      <main className="flex-grow mt-16 pt-8 pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative mb-12 pt-6">
            <div className="absolute inset-0 h-1/2 bg-gradient-to-r from-green-500 to-teal-500 rounded-3xl opacity-10"></div>
            <div className="relative text-center py-10">
              <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 dark:text-white mb-4">
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-600 to-teal-600">
                  Test Your Knowledge
                </span>
              </h1>
              <p className="text-xl text-gray-600 dark:text-gray-400 max-w-3xl mx-auto mb-8">
                Challenge yourself with our collection of interactive quizzes designed to help you learn and retain information.
              </p>
              
              {/* Search */}
              <div className="max-w-xl mx-auto relative mb-8">
                <input
                  type="text"
                  placeholder="Search quizzes..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 rounded-full border border-gray-300 dark:border-gray-700 shadow-md focus:ring-2 focus:ring-teal-500 focus:border-transparent dark:bg-gray-800 dark:text-white"
                />
                <FiSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-500 dark:text-gray-400" size={20} />
              </div>
              
              {/* Difficulty Filter */}
              <div className="flex flex-wrap justify-center gap-2">
                {difficulties.map(diff => (
                  <button
                    key={diff}
                    onClick={() => setDifficulty(diff)}
                    className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                      difficulty === diff
                        ? "bg-teal-600 text-white"
                        : "bg-gray-200 text-gray-700 dark:bg-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600"
                    }`}
                  >
                    {diff}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {loading ? (
            <div className="flex justify-center items-center py-20">
              <FiLoader className="animate-spin text-teal-600 mr-2" size={28} />
              <span className="text-gray-600 dark:text-gray-400 text-lg">Loading quizzes...</span>
            </div>
          ) : error ? (
            <div className="text-center bg-red-50 dark:bg-red-900/20 py-10 rounded-xl shadow">
              <p className="text-red-600 dark:text-red-400 text-lg font-medium mb-4">{error}</p>
              <button 
                onClick={() => window.location.reload()} 
                className="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
              >
                Try Again
              </button>
            </div>
          ) : filteredQuizzes.length === 0 ? (
            <div className="text-center py-16">
              <div className="inline-flex justify-center items-center w-20 h-20 bg-gray-200 dark:bg-gray-700 rounded-full mb-4">
                <FiBookOpen className="text-gray-500 dark:text-gray-400" size={32} />
              </div>
              <p className="text-xl text-gray-600 dark:text-gray-400 mb-4">No quizzes match your search.</p>
              <button 
                onClick={() => {setSearchTerm(""); setDifficulty("All");}}
                className="px-6 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition"
              >
                Clear Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredQuizzes.map((quiz) => (
                <div
                  key={quiz._id}
                  className="bg-white dark:bg-gray-800 rounded-xl overflow-hidden shadow-md hover:shadow-xl transition-all duration-300 flex flex-col h-full transform hover:-translate-y-1 border border-gray-100 dark:border-gray-700"
                >
                  <div className="h-3 bg-gradient-to-r from-green-400 to-teal-500"></div>
                  <div className="p-6">
                    <div className="flex justify-between items-start mb-4">
                      <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                        {quiz.title}
                      </h3>
                      {quiz.difficulty && (
                        <span className={`inline-block px-2 py-1 text-xs font-semibold rounded-full ${getDifficultyColor(quiz.difficulty)}`}>
                          {quiz.difficulty}
                        </span>
                      )}
                    </div>
                    
                    <p className="text-gray-600 dark:text-gray-400 mb-6 line-clamp-2">
                      {quiz.description || "Test your knowledge on this subject with our interactive quiz."}
                    </p>
                    
                    <div className="flex items-center text-sm text-gray-500 dark:text-gray-400 mt-auto mb-4 space-x-4">
                      <div className="flex items-center">
                        <FiAward className="mr-1" size={16} />
                        <span>{quiz.totalPoints || 100} pts</span>
                      </div>
                      <div className="flex items-center">
                        <FiClock className="mr-1" size={16} />
                        <span>{getEstimatedTime(quiz.questions?.length)}</span>
                      </div>
                    </div>
                    
                    <Link to={`/quizzes/${quiz._id}`} className="block w-full">
                      <button className="w-full flex items-center justify-center px-4 py-3 bg-gradient-to-r from-green-500 to-teal-500 text-white rounded-lg font-medium hover:from-green-600 hover:to-teal-600 transition-all duration-300 shadow-md hover:shadow-lg">
                        Start Quiz
                      </button>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
      
      <Footer />
    </div>
  );
};

export default QuizList;
