import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import axiosInstance from "../axiosInstance";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { FiCode, FiLoader, FiSearch, FiFilter, FiCheck } from "react-icons/fi";

export default function ExamplesPage() {
  const [examples, setExamples] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [activeLanguage, setActiveLanguage] = useState("All");
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    const fetchExamples = async () => {
      try {
        setLoading(true);
        const response = await axiosInstance.get('/api/examples');
        setExamples(response.data);
        setError(null);
      } catch (error) {
        console.error("Error fetching examples:", error);
        setError("Failed to load examples");
      } finally {
        setLoading(false);
      }
    };

    fetchExamples();
  }, []);

  // Get all unique languages for filtering
  const languages = ["All", ...new Set(examples.map(example => example.language))];

  // Filter examples by search term and language
  const filteredExamples = examples.filter(example => {
    const matchesSearch = example.language.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesLanguage = activeLanguage === "All" || example.language === activeLanguage;
    return matchesSearch && matchesLanguage;
  });

  return (
    <div className="flex flex-col min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
      <Navbar />
      
      <main className="flex-grow mt-16 pt-8 pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative mb-16 pt-8">
            <div className="absolute inset-0 h-2/3 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-3xl opacity-10"></div>
            <div className="relative text-center py-10">
              <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 dark:text-white mb-4">
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">
                  Code Examples
                </span>
              </h1>
              <p className="text-xl text-gray-600 dark:text-gray-400 max-w-3xl mx-auto mb-10">
                Explore practical code examples in various programming languages to help you understand key concepts and accelerate your learning.
              </p>
              
              {/* Search bar */}
              <div className="max-w-2xl mx-auto relative mt-8">
                <input
                  type="text"
                  placeholder="Search by language..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-12 pr-4 py-4 rounded-full border border-gray-300 dark:border-gray-700 shadow-md focus:ring-2 focus:ring-indigo-500 focus:border-transparent dark:bg-gray-800 dark:text-white"
                />
                <FiSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-500 dark:text-gray-400" size={20} />
                <button 
                  onClick={() => setShowFilters(!showFilters)}
                  className="absolute right-4 top-1/2 transform -translate-y-1/2 p-2 rounded-full bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
                >
                  <FiFilter className="text-gray-700 dark:text-gray-300" size={18} />
                </button>
              </div>
              
              {/* Filter options */}
              {showFilters && (
                <div className="max-w-3xl mx-auto mt-4 p-4 bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700">
                  <div className="flex flex-wrap gap-2 justify-center">
                    {languages.map(language => (
                      <button
                        key={language}
                        onClick={() => setActiveLanguage(language)}
                        className={`flex items-center px-4 py-2 rounded-full text-sm font-medium transition-all ${
                          activeLanguage === language
                            ? "bg-indigo-600 text-white"
                            : "bg-gray-200 text-gray-700 dark:bg-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600"
                        }`}
                      >
                        {activeLanguage === language && <FiCheck className="mr-1" size={14} />}
                        {language}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {loading ? (
            <div className="flex justify-center items-center py-20">
              <FiLoader className="animate-spin text-indigo-600 mr-2" size={28} />
              <span className="text-gray-600 dark:text-gray-400 text-lg">Loading examples...</span>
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
          ) : filteredExamples.length === 0 ? (
            <div className="text-center py-12">
              <div className="inline-flex justify-center items-center w-20 h-20 bg-gray-200 dark:bg-gray-700 rounded-full mb-4">
                <FiCode className="text-gray-500 dark:text-gray-400" size={32} />
              </div>
              <p className="text-xl text-gray-600 dark:text-gray-400 mb-4">No examples match your search.</p>
              <button 
                onClick={() => {setSearchTerm(""); setActiveLanguage("All");}}
                className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition"
              >
                Clear Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredExamples.map((example) => (
                <Link 
                  key={example._id} 
                  to={`/examples/${example._id}`}
                  className="group bg-white dark:bg-gray-800 rounded-xl overflow-hidden shadow-md hover:shadow-xl transition-all duration-300 border border-gray-200 dark:border-gray-700 flex flex-col h-full transform hover:-translate-y-1"
                >
                  <div className="h-24 bg-gradient-to-r from-blue-500 to-indigo-600 p-6 flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="bg-white dark:bg-gray-900 p-3 rounded-full shadow-lg">
                        <FiCode className="text-indigo-600" size={24} />
                      </div>
                      <h3 className="text-xl font-bold text-white ml-3">
                        {example.language}
                      </h3>
                    </div>
                    <span className="bg-white/20 text-white text-xs font-medium px-2.5 py-1 rounded-full">
                      {example.sections.length} section{example.sections.length !== 1 ? 's' : ''}
                    </span>
                  </div>
                  
                  <div className="p-6 flex-grow">
                    <ul className="space-y-2">
                      {example.sections.slice(0, 3).map((section, idx) => (
                        <li key={idx} className="flex items-start">
                          <span className="inline-flex items-center justify-center h-6 w-6 rounded-full bg-indigo-100 dark:bg-indigo-900/30 text-indigo-800 dark:text-indigo-300 text-xs font-medium mr-3 mt-0.5">
                            {idx + 1}
                          </span>
                          <span className="text-gray-700 dark:text-gray-300 line-clamp-1">
                            {section.title || `Section ${idx + 1}`}
                          </span>
                        </li>
                      ))}
                      {example.sections.length > 3 && (
                        <li className="text-indigo-600 dark:text-indigo-400 text-sm font-medium pl-9">
                          +{example.sections.length - 3} more sections
                        </li>
                      )}
                    </ul>
                  </div>
                  
                  <div className="px-6 pb-6 mt-auto">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-600 dark:text-gray-400">
                        {example.sections.reduce((total, section) => total + (section.examples?.length || 0), 0)} example{example.sections.reduce((total, section) => total + (section.examples?.length || 0), 0) !== 1 ? 's' : ''}
                      </span>
                      <span className="font-medium text-indigo-600 dark:text-indigo-400 group-hover:underline">
                        View Details →
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </main>
      
      <Footer />
    </div>
  );
} 