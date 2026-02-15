import React, { useState, useEffect } from "react";
import axiosInstance from '../axiosInstance';
import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";

export default function AdminDashboard() {
  const [tutorialsCount, setTutorialsCount] = useState(0);
  const [blogsCount, setBlogsCount] = useState(0);
  const [quizzesCount, setQuizzesCount] = useState(0);
  const [examplesCount, setExamplesCount] = useState(0);
  const [recentActivity, setRecentActivity] = useState([]);
  const [loading, setLoading] = useState(true);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        setError(null);

        // Helper function to fetch and count
        const fetchAndCount = async (endpoint) => {
          try {
            const response = await axiosInstance.get(endpoint);
            // Handle potential nested data structures
            let dataArray = [];
            if (Array.isArray(response.data)) {
              dataArray = response.data;
            } else if (response.data && Array.isArray(response.data.data)) {
              dataArray = response.data.data;
            }
            return dataArray.length;
          } catch (err) {
            console.warn(`Failed to fetch ${endpoint}:`, err);
            return 0; // Return 0 if a specific endpoint fails
          }
        };

        const [tutorialCount, blogCount, quizCount, exampleCount] = await Promise.all([
          fetchAndCount("/api/tutorials"),
          fetchAndCount("/api/blogs"),
          fetchAndCount("/api/quizzes"),
          fetchAndCount("/api/examples")
        ]);

        setTutorialsCount(tutorialCount);
        setBlogsCount(blogCount);
        setQuizzesCount(quizCount);
        setExamplesCount(exampleCount);

        // Mock recent activity data (in a real app, this would come from an API)
        setRecentActivity([
          { id: 1, type: 'tutorial', title: 'Getting Started with React', action: 'created', timestamp: '2 hours ago', user: 'Admin' },
          { id: 2, type: 'blog', title: 'Best Practices for Web Development', action: 'updated', timestamp: '4 hours ago', user: 'Admin' },
          { id: 3, type: 'quiz', title: 'JavaScript Fundamentals Quiz', action: 'created', timestamp: '1 day ago', user: 'Admin' },
          { id: 4, type: 'example', title: 'React Router Implementation', action: 'created', timestamp: '2 days ago', user: 'Admin' },
          { id: 5, type: 'blog', title: 'CSS Grid Layout Tutorial', action: 'updated', timestamp: '3 days ago', user: 'Admin' },
        ]);

      } catch (err) {
        console.error("Error fetching dashboard stats:", err);
        setError("Failed to load some dashboard statistics.");
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  // Function to get icon for activity type
  const getActivityIcon = (type) => {
    switch (type) {
      case 'tutorial':
        return (
          <div className="p-2 rounded-full bg-indigo-100 text-indigo-600">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
            </svg>
          </div>
        );
      case 'blog':
        return (
          <div className="p-2 rounded-full bg-green-100 text-green-600">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1M19 20a2 2 0 002-2V8a2 2 0 00-2-2h-5a2 2 0 00-2 2v12a2 2 0 002 2h5z" />
            </svg>
          </div>
        );
      case 'quiz':
        return (
          <div className="p-2 rounded-full bg-purple-100 text-purple-600">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
        );
      case 'example':
        return (
          <div className="p-2 rounded-full bg-blue-100 text-blue-600">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
        );
      default:
        return (
          <div className="p-2 rounded-full bg-gray-100 text-gray-600">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
        );
    }
  };

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-gray-900">
      {/* Progress Bar - Only visible when loading */}
      {loading && (
        <div className="fixed top-0 left-0 w-full z-50">
          <div className="h-1 bg-gray-200 dark:bg-gray-700">
            <div
              className="h-1 bg-indigo-600 transition-all duration-300 ease-out"
              style={{ width: `${progress}%` }}
            ></div>
          </div>
        </div>
      )}

      {/* Sidebar */}
      <Sidebar />

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <Topbar />

        <main className="flex-1 overflow-y-auto p-5">
          <div className="container mx-auto">
            <div className="grid grid-cols-1 gap-5 mt-2">
              {/* Page Title */}
              <div>
                <h1 className="text-2xl font-semibold text-gray-800 dark:text-white">Dashboard</h1>
                <p className="text-sm text-gray-600 dark:text-gray-400">Welcome to your admin dashboard</p>
              </div>

              {/* Stats Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
                {/* Tutorials Card */}
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm overflow-hidden transition-all duration-300 hover:shadow-md">
                  <div className="p-5">
                    <div className="flex items-center">
                      <div className="rounded-full p-3 bg-indigo-100 dark:bg-indigo-900/30">
                        <svg className="w-6 h-6 text-indigo-600 dark:text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                        </svg>
                      </div>
                      <div className="ml-4 relative">
                        <h2 className="font-semibold text-gray-600 dark:text-gray-300 text-sm uppercase tracking-wide">Tutorials</h2>
                        <div className="flex items-center">
                          <p className="font-bold text-2xl text-gray-800 dark:text-white">{tutorialsCount}</p>
                          {tutorialsCount > 0 && (
                            <span className="ml-2 px-2 py-1 text-xs font-semibold text-indigo-800 bg-indigo-100 dark:bg-indigo-900 dark:text-indigo-200 rounded-full flex items-center">
                              <span className="animate-pulse inline-block mr-1 h-2 w-2 rounded-full bg-indigo-600 dark:bg-indigo-400"></span>
                              Active
                            </span>
                          )}
                          {loading ? (
                            <span className="ml-2 px-2 py-1 text-xs font-semibold text-gray-600 bg-gray-100 dark:bg-gray-700 dark:text-gray-300 rounded-full">
                              Loading...
                            </span>
                          ) : tutorialsCount === 0 ? (
                            <span className="ml-2 px-2 py-1 text-xs font-semibold text-red-800 bg-red-100 dark:bg-red-900/30 dark:text-red-200 rounded-full">
                              No tutorials
                            </span>
                          ) : null}
                        </div>
                        <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                          Last updated: {new Date().toLocaleDateString()}
                        </div>
                      </div>
                    </div>
                    <div className="mt-4">
                      <a href="/admin/tutorials" className="text-indigo-600 dark:text-indigo-400 text-sm font-medium hover:underline">
                        View all tutorials →
                      </a>
                    </div>
                  </div>
                  <div className="bg-indigo-600 h-1"></div>
                </div>

                {/* Blogs Card */}
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm overflow-hidden transition-all duration-300 hover:shadow-md">
                  <div className="p-5">
                    <div className="flex items-center">
                      <div className="rounded-full p-3 bg-green-100 dark:bg-green-900/30">
                        <svg className="w-6 h-6 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1M19 20a2 2 0 002-2V8a2 2 0 00-2-2h-5a2 2 0 00-2 2v12a2 2 0 002 2h5z" />
                        </svg>
                      </div>
                      <div className="ml-4">
                        <h2 className="font-semibold text-gray-600 dark:text-gray-300 text-sm uppercase tracking-wide">Blogs</h2>
                        <p className="font-bold text-2xl text-gray-800 dark:text-white">{blogsCount}</p>
                      </div>
                    </div>
                    <div className="mt-4">
                      <a href="/admin/blog" className="text-green-600 dark:text-green-400 text-sm font-medium hover:underline">
                        View all blogs →
                      </a>
                    </div>
                  </div>
                  <div className="bg-green-600 h-1"></div>
                </div>

                {/* Quizzes Card */}
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm overflow-hidden transition-all duration-300 hover:shadow-md">
                  <div className="p-5">
                    <div className="flex items-center">
                      <div className="rounded-full p-3 bg-purple-100 dark:bg-purple-900/30">
                        <svg className="w-6 h-6 text-purple-600 dark:text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                      </div>
                      <div className="ml-4">
                        <h2 className="font-semibold text-gray-600 dark:text-gray-300 text-sm uppercase tracking-wide">Quizzes</h2>
                        <p className="font-bold text-2xl text-gray-800 dark:text-white">{quizzesCount}</p>
                      </div>
                    </div>
                    <div className="mt-4">
                      <a href="/admin/create-quiz" className="text-purple-600 dark:text-purple-400 text-sm font-medium hover:underline">
                        View all quizzes →
                      </a>
                    </div>
                  </div>
                  <div className="bg-purple-600 h-1"></div>
                </div>

                {/* Examples Card */}
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm overflow-hidden transition-all duration-300 hover:shadow-md">
                  <div className="p-5">
                    <div className="flex items-center">
                      <div className="rounded-full p-3 bg-blue-100 dark:bg-blue-900/30">
                        <svg className="w-6 h-6 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                      </div>
                      <div className="ml-4">
                        <h2 className="font-semibold text-gray-600 dark:text-gray-300 text-sm uppercase tracking-wide">Examples</h2>
                        <p className="font-bold text-2xl text-gray-800 dark:text-white">{examplesCount}</p>
                      </div>
                    </div>
                    <div className="mt-4">
                      <a href="/admin/examples" className="text-blue-600 dark:text-blue-400 text-sm font-medium hover:underline">
                        View all examples →
                      </a>
                    </div>
                  </div>
                  <div className="bg-blue-600 h-1"></div>
                </div>
              </div>

             

              {/* Quick Actions */}
              <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm overflow-hidden">
                <div className="border-b border-gray-200 dark:border-gray-700 px-5 py-4">
                  <h2 className="font-semibold text-gray-800 dark:text-white">Quick Actions</h2>
                </div>
                <div className="p-5 grid grid-cols-1 md:grid-cols-4 gap-4">
                  <a href="/admin/create-tutorial" className="flex items-center p-3 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-700 dark:text-indigo-300 rounded-lg hover:bg-indigo-100 dark:hover:bg-indigo-900/40 transition-colors duration-150">
                    <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                    </svg>
                    <span className="text-sm font-medium">New Tutorial</span>
                  </a>
                  <a href="/admin/blog" className="flex items-center p-3 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-300 rounded-lg hover:bg-green-100 dark:hover:bg-green-900/40 transition-colors duration-150">
                    <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                    </svg>
                    <span className="text-sm font-medium">New Blog</span>
                  </a>
                  <a href="/admin/create-quiz" className="flex items-center p-3 bg-purple-50 dark:bg-purple-900/20 text-purple-700 dark:text-purple-300 rounded-lg hover:bg-purple-100 dark:hover:bg-purple-900/40 transition-colors duration-150">
                    <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                    </svg>
                    <span className="text-sm font-medium">New Quiz</span>
                  </a>
                  <a href="/admin/create-example" className="flex items-center p-3 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-900/40 transition-colors duration-150">
                    <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                    </svg>
                    <span className="text-sm font-medium">New Example</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
