import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axiosInstance from "../axiosInstance";
import Footer from "../components/Footer";
import Navbar from "../components/Navbar";
import { FiSearch, FiBookOpen, FiLoader, FiBook } from "react-icons/fi";

export default function TutorialsPage() {
  const [tutorials, setTutorials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  useEffect(() => {
    const fetchTutorials = async () => {
      try {
        setLoading(true);
        const response = await axiosInstance.get('/api/tutorials');
        
        // Check if the response data is an array, or nested within an object
        let tutorialsData = [];
        if (Array.isArray(response.data)) {
          tutorialsData = response.data;
        } else if (response.data && Array.isArray(response.data.data)) {
          // Handle common nesting like { data: [...] }
          tutorialsData = response.data.data;
        } else if (response.data && Array.isArray(response.data.tutorials)) {
          // Handle common nesting like { tutorials: [...] }
          tutorialsData = response.data.tutorials;
        } else {
          // Log a warning if the structure is unexpected
          console.warn("API response for /api/tutorials was not an array or expected object structure:", response.data);
        }

        setTutorials(tutorialsData); // Ensure we always set an array
        setError(null);
      } catch (error) {
        console.error("Error fetching tutorials:", error);
        setError("Failed to load tutorials");
        setTutorials([]); // Set to empty array on error too
      } finally {
        setLoading(false);
      }
    };

    fetchTutorials();
  }, []);

  // Extract unique categories from tutorials
  const categories = tutorials.length > 0 
    ? ["All", ...new Set(tutorials.map(tutorial => tutorial.category || "Uncategorized"))]
    : ["All"];

  // Filter tutorials based on search term and selected category
  const filteredTutorials = tutorials.filter(tutorial => {
    const matchesSearch = tutorial.title.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === "All" || tutorial.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  // Default placeholder image as a data URI - simple gradient
  const defaultPlaceholderImage = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='150' height='150' viewBox='0 0 150 150'%3E%3Cdefs%3E%3ClinearGradient id='grad' x1='0%25' y1='0%25' x2='100%25' y2='100%25'%3E%3Cstop offset='0%25' style='stop-color:%238b5cf6;stop-opacity:1' /%3E%3Cstop offset='100%25' style='stop-color:%236366f1;stop-opacity:1' /%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='150' height='150' fill='url(%23grad)' /%3E%3Ctext x='50%25' y='50%25' font-family='Arial' font-size='20' text-anchor='middle' dominant-baseline='middle' fill='white'%3ELearning%3C/text%3E%3C/svg%3E";

  return (
    <div className="flex flex-col min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
      <Navbar />
      
      <main className="flex-grow pt-20 pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Hero Section */}
          <div className="text-center mb-12 py-8">
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-4 tracking-tight">
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-indigo-600">
                Master New Skills
              </span>
            </h1>
            <p className="text-xl text-gray-600 dark:text-gray-400 max-w-3xl mx-auto">
              Explore our comprehensive collection of tutorials designed to help you learn and grow.
            </p>
          </div>

          {/* Search and Filter */}
          <div className="mb-10 flex flex-col md:flex-row gap-4 items-center justify-between">
            <div className="relative w-full md:w-1/2">
              <input
                type="text"
                placeholder="Search tutorials..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-700 rounded-full focus:ring-2 focus:ring-purple-500 dark:bg-gray-800 dark:text-white"
              />
              <FiSearch className="absolute left-3 top-3.5 text-gray-400 dark:text-gray-500" size={20} />
            </div>
            
            <div className="flex items-center space-x-2 overflow-x-auto pb-2 w-full md:w-auto">
              {categories.map(category => (
                <button
                  key={category}
                  onClick={() => setSelectedCategory(category)}
                  className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
                    selectedCategory === category 
                      ? "bg-purple-600 text-white" 
                      : "bg-gray-200 text-gray-700 dark:bg-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600"
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>

          {/* Content Section */}
          {loading ? (
            <div className="flex justify-center items-center py-20">
              <FiLoader className="animate-spin text-purple-600 mr-2" size={24} />
              <span className="text-gray-600 dark:text-gray-400">Loading tutorials...</span>
            </div>
          ) : error ? (
            <div className="text-center text-red-600 py-10 bg-red-50 dark:bg-red-900/20 rounded-lg">
              <p className="text-lg font-medium">{error}</p>
              <button 
                onClick={() => window.location.reload()} 
                className="mt-4 px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
              >
                Try Again
              </button>
            </div>
          ) : filteredTutorials.length === 0 ? (
            <div className="text-center py-16">
              <p className="text-xl text-gray-600 dark:text-gray-400">No tutorials match your search.</p>
              <button 
                onClick={() => {setSearchTerm(""); setSelectedCategory("All");}}
                className="mt-4 px-6 py-2 bg-purple-600 text-white rounded-full hover:bg-purple-700 transition"
              >
                Clear Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
              {filteredTutorials.map((tutorial) => (
                <div
                  key={tutorial._id}
                  className="bg-white dark:bg-gray-800 rounded-xl overflow-hidden shadow-lg hover:shadow-xl transition-all duration-300 flex flex-col h-full transform hover:-translate-y-1 border border-gray-100 dark:border-gray-700"
                >
                  <div className="h-40 bg-gradient-to-r from-purple-500 to-indigo-600 p-6 flex items-center justify-center">
                    {tutorial.coverImage ? (
                      <img
                        src={tutorial.coverImage}
                        alt={tutorial.title}
                        className="w-24 h-24 object-contain bg-white dark:bg-gray-900 p-2 rounded-full shadow-lg"
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.src = defaultPlaceholderImage;
                        }}
                      />
                    ) : (
                      <div className="w-24 h-24 flex items-center justify-center bg-white dark:bg-gray-900 p-2 rounded-full shadow-lg">
                        <FiBook className="text-purple-600 dark:text-purple-400" size={36} />
                      </div>
                    )}
                  </div>
                  <div className="p-6 flex-grow">
                    <div className="flex items-start mb-2">
                      {tutorial.category && (
                        <span className="inline-block px-2 py-1 text-xs font-semibold bg-purple-100 dark:bg-purple-900 text-purple-800 dark:text-purple-200 rounded-full">
                          {tutorial.category}
                        </span>
                      )}
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                      {tutorial.title}
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400 mb-4 line-clamp-2">
                      {tutorial.description || "Learn the fundamentals and advanced concepts."}
                    </p>
                  </div>
                  <div className="px-6 pb-6 pt-2">
                    <Link to={`/tutorial/${tutorial._id}/topic/0`} className="block w-full">
                      <button className="w-full flex items-center justify-center px-4 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-lg font-medium hover:from-purple-700 hover:to-indigo-700 transition-all duration-300 shadow-md hover:shadow-lg">
                        <FiBookOpen className="mr-2" size={18} />
                        Start Learning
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
}
