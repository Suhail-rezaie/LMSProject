import React, { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useTheme } from "../context/ThemeContext";
import axiosInstance from "../axiosInstance";
import { FiHome, FiSettings, FiLogOut, FiBookOpen, FiEdit, FiFileText, FiHelpCircle, FiCode, FiUsers, FiMenu, FiChevronDown, FiChevronRight } from "react-icons/fi";

// Utility function to style the dropdown items consistently
const DropdownItem = ({ onClick, children }) => {
  const { isDarkMode } = useTheme();
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center py-2 px-3 text-sm rounded-md text-gray-300 hover:text-white ${
        isDarkMode ? "hover:bg-indigo-800/60" : "hover:bg-indigo-600/60"
      } transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-opacity-50`}
    >
      {children}
    </button>
  );
};

export default function Sidebar({ resetForm }) {
  const [tutorials, setTutorials] = useState([]);
  const [blogs, setBlogs] = useState([]);
  const [quizzes, setQuizzes] = useState([]);
  const [examples, setExamples] = useState([]);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const navigate = useNavigate();
  const location = useLocation();
  const { isDarkMode } = useTheme();
  
  // Track which sections are open
  const [openSections, setOpenSections] = useState({
    tutorials: false,
    blogs: false,
    quizzes: false,
    examples: false
  });
  
  // Track loading state for each section
  const [dataLoading, setDataLoading] = useState({
    tutorials: false, 
    blogs: false, 
    quizzes: false, 
    examples: false
  });
  
  // Fetch data when component mounts
  useEffect(() => {
    // Prefetch all data on component mount
    fetchData('tutorials');
    fetchData('blogs');
    fetchData('quizzes');
    fetchData('examples');
  }, []);

  // Toggle section visibility
  const toggleSection = (section) => {
    setOpenSections(prev => ({ 
      ...prev, 
      [section]: !prev[section] 
    }));
  };

  // Function to fetch data for a specific section
  const fetchData = async (section) => {
    let endpoint = "";
    let setState;
    let loadingKey = "";

    switch(section) {
      case 'tutorials': 
        endpoint = '/api/tutorials'; 
        setState = setTutorials;
        loadingKey = 'tutorials';
        break;
      case 'blogs': 
        endpoint = '/api/blogs'; 
        setState = setBlogs;
        loadingKey = 'blogs';
        break;
      case 'quizzes': 
        endpoint = '/api/quizzes'; 
        setState = setQuizzes;
        loadingKey = 'quizzes';
        break;
      case 'examples': 
        endpoint = '/api/examples'; 
        setState = setExamples;
        loadingKey = 'examples';
        break;
      default: return;
    }

    setDataLoading(prev => ({...prev, [loadingKey]: true }));
    try {
      console.log(`[Sidebar] Fetching ${section} from ${endpoint}...`);
      const response = await axiosInstance.get(endpoint);
      console.log(`[Sidebar] Response for ${section}:`, response);
      
      // More robust data extraction
      let dataArray = [];
      // Check common patterns: directly an array, or nested under 'data' or 'results' keys
      if (Array.isArray(response.data)) {
        dataArray = response.data;
      } else if (response.data && Array.isArray(response.data.data)) {
        dataArray = response.data.data;
      } else if (response.data && Array.isArray(response.data.results)) {
        dataArray = response.data.results;
      } else {
         console.warn(`[Sidebar] Response for ${endpoint} did not contain an array in expected locations ('data', 'response.data', 'response.data.results'):`, response.data);
         // Attempt to find an array somewhere in the response object keys
         if (response.data && typeof response.data === 'object' && !Array.isArray(response.data)) {
            const keyWithArray = Object.keys(response.data).find(key => Array.isArray(response.data[key]));
            if (keyWithArray) {
                console.warn(`[Sidebar] Found array under unexpected key '${keyWithArray}' for endpoint ${endpoint}. Using that.`);
                dataArray = response.data[keyWithArray];
            }
         }
      }
      
      console.log(`[Sidebar] Extracted ${dataArray.length} items for ${section}:`, dataArray);
      setState(dataArray);
    } catch (error) {
      // Log the specific error related to the request
      if (error.response) {
        // Request made and server responded
        console.error(`Error fetching ${section} from ${endpoint}: Status ${error.response.status}`, error.response.data);
      } else if (error.request) {
        // Request was made but no response received
        console.error(`Error fetching ${section}: No response received from ${endpoint}`, error.request);
      } else {
        // Something happened in setting up the request
        console.error(`Error fetching ${section}: Error setting up request to ${endpoint}`, error.message);
      }
      setState([]); // Set empty on error
    } finally {
      setDataLoading(prev => ({...prev, [loadingKey]: false }));
    }
  };

  // Navigation handlers
  const handleCreateNewBlog = () => {
    navigate("/admin/blog");
  };

  const handleCreateNewTutorial = () => {
    navigate("/admin/create-tutorial");
  };

  const handleCreateNewQuiz = () => {
    navigate("/admin/create-quiz");
  };

  const handleCreateNewExample = () => {
    navigate("/admin/create-example");
  };

  const handleOpenBlog = async (blogId) => {
    try {
      setLoading(true);
      setProgress(0);

      const progressInterval = setInterval(() => {
        setProgress((prev) => (prev < 90 ? prev + 10 : prev));
      }, 100);

      const response = await axiosInstance.get(
        `/api/blogs/${blogId}`
      );
      // Standardize data access, preferring nested 'data' key
      const blogData = response.data?.data || response.data;

      clearInterval(progressInterval);
      setProgress(100);
      navigate("/admin/blog", { state: { blog: blogData } });
    } catch (error) {
      console.error("Error fetching blog:", error);
    } finally {
      setLoading(false);
      setProgress(0);
    }
  };

  const handleOpenTutorial = async (tutorialId) => {
    try {
      setLoading(true);
      setProgress(0);

      const progressInterval = setInterval(() => {
        setProgress((prev) => (prev < 90 ? prev + 10 : prev));
      }, 100);

      const response = await axiosInstance.get(
        `/api/tutorials/${tutorialId}`
      );
      // Standardize data access, preferring nested 'data' key
      const tutorialData = response.data?.data || response.data;

      clearInterval(progressInterval);
      setProgress(100);
      navigate("/admin/create-tutorial", { state: { tutorial: tutorialData } });
    } catch (error) {
      console.error("Error fetching tutorial:", error);
    } finally {
      setLoading(false);
      setProgress(0);
    }
  };

  const handleOpenQuiz = async (quizId) => {
    try {
      setLoading(true);
      setProgress(0);

      const progressInterval = setInterval(() => {
        setProgress((prev) => (prev < 90 ? prev + 10 : prev));
      }, 100);

      const response = await axiosInstance.get(
        `/api/quizzes/${quizId}`
      );
      // Standardize data access, preferring nested 'data' key
      const quizData = response.data?.data || response.data;

      clearInterval(progressInterval);
      setProgress(100);
      navigate(`/admin/create-quiz/${quizId}`, { state: { quiz: quizData } });
    } catch (error) {
      console.error("Error fetching quiz:", error);
    } finally {
      setLoading(false);
      setProgress(0);
    }
  };

  const handleOpenExample = async (exampleId) => {
    try {
      setLoading(true);
      setProgress(0);

      const progressInterval = setInterval(() => {
        setProgress((prev) => (prev < 90 ? prev + 10 : prev));
      }, 100);

      const response = await axiosInstance.get(
        `/api/examples/${exampleId}`
      );
      // Standardize data access, preferring nested 'data' key
      const exampleData = response.data?.data || response.data;

      clearInterval(progressInterval);
      setProgress(100);
      navigate("/admin/create-example", { state: { example: exampleData } });
    } catch (error) {
      console.error("Error fetching example:", error);
    } finally {
      setLoading(false);
      setProgress(0);
    }
  };

  // Check if a path is active
  const isActive = (path) => {
    return location.pathname === path;
  };

  // Toggle sidebar visibility on mobile
  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  const handleLogout = () => {
    localStorage.removeItem('admin_token');
    navigate('/admin/auth');
  };

  return (
    <>
      {/* Mobile sidebar toggle button */}
      <button
        className={`lg:hidden fixed z-20 bottom-4 right-4 ${
          isDarkMode ? "bg-indigo-800" : "bg-indigo-600"
        } text-white p-3 rounded-full shadow-lg`}
        onClick={toggleSidebar}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="h-6 w-6"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          {isSidebarOpen ? (
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M6 18L18 6M6 6l12 12"
            />
          ) : (
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4 6h16M4 12h16M4 18h16"
            />
          )}
        </svg>
      </button>

      {/* Sidebar */}
      <div
        className={`${
          isSidebarOpen ? "translate-x-0" : "-translate-x-full"
        } transition-transform duration-300 ease-in-out fixed lg:relative z-10 w-64 h-screen ${
          isDarkMode ? "bg-gray-900" : "bg-gray-800"
        } text-white overflow-y-auto shadow-lg`}
      >
        <div className={`p-5 border-b ${isDarkMode ? "border-gray-800" : "border-gray-700"}`}>
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-indigo-300">Admin Portal</h2>
            <button
              onClick={toggleSidebar}
              className="lg:hidden text-gray-400 hover:text-white"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>
        </div>

        <nav className="p-4">
          {/* Dashboard Link */}
          <Link
            to="/admin/dashboard"
            className={`flex items-center p-3 mb-2 rounded-lg transition-all duration-200 ${
              isActive("/admin/dashboard")
                ? `${isDarkMode ? "bg-indigo-800" : "bg-indigo-600"} text-white`
                : `text-gray-300 hover:text-white ${isDarkMode ? "hover:bg-gray-800/60" : "hover:bg-gray-700/60"}`
            }`}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5 mr-3"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
              />
            </svg>
            <span>Dashboard</span>
          </Link>

          {/* Tutorials Section */}
          <div className="mb-2">
            <button
              onClick={() => toggleSection('tutorials')}
              className={`flex items-center justify-between w-full p-3 rounded-lg text-gray-300 hover:text-white ${
                isDarkMode ? "hover:bg-gray-800/60" : "hover:bg-gray-700/60"
              } transition-all duration-200`}
            >
              <div className="flex items-center">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5 mr-3"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
                  />
                </svg>
                <span>Tutorials</span>
              </div>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className={`h-4 w-4 transition-transform duration-200 ${
                  openSections.tutorials ? "rotate-180" : ""
                }`}
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            </button>

            {/* Tutorials Dropdown */}
            <div
              className={`overflow-hidden transition-all duration-300 ${
                openSections.tutorials
                  ? "max-h-96 opacity-100"
                  : "max-h-0 opacity-0"
              }`}
            >
              <div className="pl-12 py-2">
                <button
                  onClick={handleCreateNewTutorial}
                  className={`w-full flex items-center py-2 px-3 text-sm rounded-md text-indigo-300 hover:text-white ${
                    isDarkMode ? "hover:bg-indigo-800/60" : "hover:bg-indigo-600/60"
                  } transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-opacity-50`}
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-4 w-4 mr-2"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 6v6m0 0v6m0-6h6m-6 0H6"
                    />
                  </svg>
                  <span>Create New</span>
                </button>

                {dataLoading.tutorials ? (
                  <div className="py-2 px-3">
                    <LoadingSpinner />
                  </div>
                ) : tutorials && tutorials.length > 0 ? (
                  tutorials.map((tutorial) => (
                    <DropdownItem
                      key={tutorial._id}
                      onClick={() => handleOpenTutorial(tutorial._id)}
                    >
                      <span className="truncate">{tutorial.name || tutorial.title}</span>
                    </DropdownItem>
                  ))
                ) : (
                  <div className={`py-2 px-3 text-sm text-gray-400`}>
                    No tutorials found
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Blogs Section */}
          <div className="mb-2">
            <button
              onClick={() => toggleSection('blogs')}
              className={`flex items-center justify-between w-full p-3 rounded-lg text-gray-300 hover:text-white ${
                isDarkMode ? "hover:bg-gray-800/60" : "hover:bg-gray-700/60"
              } transition-all duration-200`}
            >
              <div className="flex items-center">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5 mr-3"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1M19 20a2 2 0 002-2V8a2 2 0 00-2-2h-5a2 2 0 00-2 2v12a2 2 0 002 2h5z"
                  />
                </svg>
                <span>Blogs</span>
              </div>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className={`h-4 w-4 transition-transform duration-200 ${
                  openSections.blogs ? "rotate-180" : ""
                }`}
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            </button>

            {/* Blogs Dropdown */}
            <div
              className={`overflow-hidden transition-all duration-300 ${
                openSections.blogs ? "max-h-96 opacity-100" : "max-h-0 opacity-0"
              }`}
            >
              <div className="pl-12 py-2">
                <button
                  onClick={handleCreateNewBlog}
                  className={`w-full flex items-center py-2 px-3 text-sm rounded-md text-indigo-300 hover:text-white ${
                    isDarkMode ? "hover:bg-indigo-800/60" : "hover:bg-indigo-600/60"
                  } transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-opacity-50`}
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-4 w-4 mr-2"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 6v6m0 0v6m0-6h6m-6 0H6"
                    />
                  </svg>
                  <span>Create New</span>
                </button>

                {dataLoading.blogs ? (
                  <div className="py-2 px-3">
                    <LoadingSpinner />
                  </div>
                ) : blogs && blogs.length > 0 ? (
                  blogs.map((blog) => (
                    <DropdownItem
                      key={blog._id}
                      onClick={() => handleOpenBlog(blog._id)}
                    >
                      <span className="truncate">{blog.name || blog.title}</span>
                    </DropdownItem>
                  ))
                ) : (
                  <div className={`py-2 px-3 text-sm text-gray-400`}>
                    No blogs found
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Quizzes Section */}
          <div className="mb-2">
            <button
              onClick={() => toggleSection('quizzes')}
              className={`flex items-center justify-between w-full p-3 rounded-lg text-gray-300 hover:text-white ${
                isDarkMode ? "hover:bg-gray-800/60" : "hover:bg-gray-700/60"
              } transition-all duration-200`}
            >
              <div className="flex items-center">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5 mr-3"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                <span>Quizzes</span>
              </div>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className={`h-4 w-4 transition-transform duration-200 ${
                  openSections.quizzes ? "rotate-180" : ""
                }`}
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            </button>

            {/* Quizzes Dropdown */}
            <div
              className={`overflow-hidden transition-all duration-300 ${
                openSections.quizzes ? "max-h-96 opacity-100" : "max-h-0 opacity-0"
              }`}
            >
              <div className="pl-12 py-2">
                <button
                  onClick={handleCreateNewQuiz}
                  className={`w-full flex items-center py-2 px-3 text-sm rounded-md text-indigo-300 hover:text-white ${
                    isDarkMode ? "hover:bg-indigo-800/60" : "hover:bg-indigo-600/60"
                  } transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-opacity-50`}
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-4 w-4 mr-2"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 6v6m0 0v6m0-6h6m-6 0H6"
                    />
                  </svg>
                  <span>Create New</span>
                </button>

                {dataLoading.quizzes ? (
                  <div className="py-2 px-3">
                    <LoadingSpinner />
                  </div>
                ) : quizzes && quizzes.length > 0 ? (
                  quizzes.map((quiz) => (
                    <DropdownItem
                      key={quiz._id}
                      onClick={() => handleOpenQuiz(quiz._id)}
                    >
                      <span className="truncate">{quiz.name || quiz.title}</span>
                    </DropdownItem>
                  ))
                ) : (
                  <div className={`py-2 px-3 text-sm text-gray-400`}>
                    No quizzes found
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Examples Section */}
          <div className="mb-2">
            <button
              onClick={() => toggleSection('examples')}
              className={`flex items-center justify-between w-full p-3 rounded-lg text-gray-300 hover:text-white ${
                isDarkMode ? "hover:bg-gray-800/60" : "hover:bg-gray-700/60"
              } transition-all duration-200`}
            >
              <div className="flex items-center">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5 mr-3"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                  />
                </svg>
                <span>Examples</span>
              </div>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className={`h-4 w-4 transition-transform duration-200 ${
                  openSections.examples ? "rotate-180" : ""
                }`}
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            </button>

            {/* Examples Dropdown */}
            <div
              className={`overflow-hidden transition-all duration-300 ${
                openSections.examples ? "max-h-96 opacity-100" : "max-h-0 opacity-0"
              }`}
            >
              <div className="pl-12 py-2">
                <button
                  onClick={handleCreateNewExample}
                  className={`w-full flex items-center py-2 px-3 text-sm rounded-md text-indigo-300 hover:text-white ${
                    isDarkMode ? "hover:bg-indigo-800/60" : "hover:bg-indigo-600/60"
                  } transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-opacity-50`}
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-4 w-4 mr-2"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 6v6m0 0v6m0-6h6m-6 0H6"
                    />
                  </svg>
                  <span>Create New</span>
                </button>

                {dataLoading.examples ? (
                  <div className="py-2 px-3">
                    <LoadingSpinner />
                  </div>
                ) : examples && examples.length > 0 ? (
                  examples.map((example) => (
                    <DropdownItem
                      key={example._id}
                      onClick={() => handleOpenExample(example._id)}
                    >
                      <span className="truncate">
                        {example.language ? example.language : "Unnamed Example"}
                      </span>
                    </DropdownItem>
                  ))
                ) : (
                  <div className={`py-2 px-3 text-sm text-gray-400`}>
                    No examples found
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Settings Link */}
          <Link
            to="/admin/settings"
            className={`flex items-center p-3 mb-2 rounded-lg transition-all duration-200 ${
              isActive("/admin/settings")
                ? `${isDarkMode ? "bg-indigo-800" : "bg-indigo-600"} text-white`
                : `text-gray-300 hover:text-white ${isDarkMode ? "hover:bg-gray-800/60" : "hover:bg-gray-700/60"}`
            }`}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5 mr-3"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
              />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
              />
            </svg>
            <span>Settings</span>
          </Link>
        </nav>

        <div className="absolute bottom-5 left-0 right-0 px-4">
          <button
            onClick={handleLogout}
            className={`flex items-center w-full py-2 px-4 text-sm font-medium rounded-md text-gray-300 ${
              isDarkMode ? "hover:bg-red-900/50" : "hover:bg-red-700/60"
            } hover:text-white transition-colors duration-150`}
          >
            <FiLogOut className="mr-3" />
            Logout
          </button>
        </div>
      </div>
    </>
  );
}

// Updated helper components
const LoadingSpinner = () => {
  const { isDarkMode } = useTheme();
  return (
    <div className="flex items-center">
      <div className={`mr-2 animate-spin rounded-full h-4 w-4 border-b-2 ${
        isDarkMode ? 'border-indigo-400' : 'border-indigo-300'
      }`}></div>
      <span className="text-sm text-gray-400">Loading...</span>
    </div>
  );
};

// Helper components (NavItem, SectionHeader, DataItem)
const NavItem = ({ to, icon, label }) => {
  const location = useLocation();
  const { isDarkMode } = useTheme();
  const isActive = location.pathname === to;
  return (
    <Link
      to={to}
      className={`flex items-center py-2.5 px-4 text-sm rounded-md transition duration-200 ${
        isActive 
          ? 'bg-gray-900 text-white' 
          : `hover:text-white ${isDarkMode ? 'hover:bg-gray-800' : 'hover:bg-gray-700'}`
      }`}
    >
      {icon && <span className="mr-3">{icon}</span>}
      {label}
    </Link>
  );
};

const SectionHeader = ({ section, label, toggleSection, isOpen }) => {
  const { isDarkMode } = useTheme();
  return (
    <button 
      onClick={() => toggleSection(section)} 
      className={`flex items-center justify-between w-full py-2.5 px-4 text-sm rounded-md hover:text-white ${
        isDarkMode ? 'hover:bg-gray-800' : 'hover:bg-gray-700'
      }`}
    >
      <span className="flex items-center">
        <FiBookOpen className="mr-3" /> 
        {label}
      </span>
      {isOpen ? <FiChevronDown /> : <FiChevronRight />}
    </button>
  );
};

const DataItem = ({ to, state, label }) => {
  const { isDarkMode } = useTheme();
  return (
    <Link 
      to={to} 
      state={state} 
      className={`block py-1.5 px-4 text-xs rounded-md hover:text-white ${
        isDarkMode ? 'hover:bg-gray-800' : 'hover:bg-gray-700'
      } truncate`}
    >
      {label}
    </Link>
  );
};
