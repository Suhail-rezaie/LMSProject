import { useState, useEffect } from "react";
import { FaArrowLeft, FaCalendarAlt, FaUser, FaClock, FaBookmark } from "react-icons/fa";
import Footer from "../components/Footer";
import Navbar from "../components/Navbar";
import { useParams, useNavigate } from "react-router-dom";
import axiosInstance from "../axiosInstance";

export default function BlogPage() {
  const [blogs, setBlogs] = useState([]);
  const [selectedBlog, setSelectedBlog] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  
  const { id } = useParams(); // Get the blog ID from the URL
  const navigate = useNavigate();

  useEffect(() => {
    // If we have an ID in the URL, fetch the specific blog post
    if (id) {
      fetchSingleBlog(id);
    } else {
      // Otherwise, fetch all blogs
      fetchAllBlogs();
    }
  }, [id]);

  // Fetch a single blog by ID
  const fetchSingleBlog = async (blogId) => {
    try {
      setLoading(true);
      const response = await axiosInstance.get(`/api/blogs/${blogId}`);
      setSelectedBlog(response.data);
      setError("");
    } catch (error) {
      console.error("Error fetching blog post:", error);
      setError("Failed to fetch the blog post. It may not exist or has been removed.");
    } finally {
      setLoading(false);
    }
  };

  // Fetch all blogs
  const fetchAllBlogs = async () => {
    try {
      setLoading(true);
      const response = await axiosInstance.get('/api/blogs');
      const sortedBlogs = response.data.sort(
        (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
      );
      setBlogs(sortedBlogs);
      setError("");
    } catch (error) {
      console.error("Error fetching blogs:", error);
      setError("Failed to fetch blogs. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  // Filter blogs based on search term
  const filteredBlogs = blogs.filter(blog => 
    blog.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
    blog.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Format date
  const formatDate = (dateString) => {
    if (!dateString) return "No date";
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('en-US', options);
  };

  // Estimate read time (1 min per 200 words)
  const getReadTime = (content) => {
    if (!content) return "Quick read";
    const wordCount = content.split(/\s+/).length || 0;
    const readTime = Math.ceil(wordCount / 200);
    return `${readTime} min read`;
  };

  // Handle back button click
  const handleBackClick = () => {
    if (id) {
      navigate('/blog');
    } else {
      setSelectedBlog(null);
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
      <Navbar />
      
      <main className="flex-grow mt-16 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          {!selectedBlog ? (
            <>
              {/* Blog list view */}
              <div className="relative mb-12 pt-6">
                <div className="absolute inset-0 h-1/2 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-3xl opacity-10"></div>
                <div className="relative text-center py-10">
                  <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 dark:text-white mb-4">
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-600 to-blue-600">
                      Our Blog
                    </span>
                  </h1>
                  <p className="text-xl text-gray-600 dark:text-gray-400 max-w-3xl mx-auto mb-8">
                    Insights, tutorials, and updates from our team
                  </p>
                  
                  {/* Search bar */}
                  <div className="max-w-xl mx-auto relative">
                    <input
                      type="text"
                      placeholder="Search blog posts..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full pl-5 pr-10 py-3 rounded-full border border-gray-300 dark:border-gray-700 shadow-md focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-800 dark:text-white"
                    />
                    <svg 
                      className="absolute right-4 top-3.5 h-5 w-5 text-gray-400 dark:text-gray-500" 
                      xmlns="http://www.w3.org/2000/svg" 
                      viewBox="0 0 20 20" 
                      fill="currentColor"
                    >
                      <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
                    </svg>
                  </div>
                </div>
              </div>

              {loading ? (
                <div className="flex justify-center items-center py-16">
                  <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-blue-500"></div>
                  <span className="ml-3 text-gray-600 dark:text-gray-400">Loading blog posts...</span>
                </div>
              ) : error ? (
                <div className="text-center bg-red-50 dark:bg-red-900/20 p-8 rounded-xl shadow">
                  <p className="text-red-600 dark:text-red-400 text-lg font-medium mb-4">{error}</p>
                  <button 
                    onClick={() => window.location.reload()} 
                    className="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
                  >
                    Try Again
                  </button>
                </div>
              ) : filteredBlogs.length === 0 ? (
                <div className="text-center py-16">
                  <p className="text-xl text-gray-600 dark:text-gray-400 mb-4">No blog posts match your search.</p>
                  <button 
                    onClick={() => setSearchTerm("")} 
                    className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                  >
                    Clear Search
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {filteredBlogs.map((blog) => (
                    <div
                      key={blog._id || blog.id}
                      className="bg-white dark:bg-gray-800 rounded-xl overflow-hidden shadow-md hover:shadow-xl transition-all duration-300 flex flex-col h-full transform hover:-translate-y-1 border border-gray-200 dark:border-gray-700"
                    >
                      {blog.image && (
                        <div className="aspect-video overflow-hidden">
                          <img
                            src={blog.image}
                            alt={blog.title}
                            className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                          />
                        </div>
                      )}
                      
                      <div className="p-6 flex-grow">
                        <div className="flex items-center text-xs text-gray-500 dark:text-gray-400 mb-3 space-x-4">
                          <div className="flex items-center">
                            <FaCalendarAlt className="mr-1" />
                            <span>{formatDate(blog.createdAt)}</span>
                          </div>
                          {blog.author && (
                            <div className="flex items-center">
                              <FaUser className="mr-1" />
                              <span>{blog.author}</span>
                            </div>
                          )}
                          <div className="flex items-center">
                            <FaClock className="mr-1" />
                            <span>{getReadTime(blog.content)}</span>
                          </div>
                        </div>
                        
                        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-3 line-clamp-2">
                          {blog.title}
                        </h2>
                        
                        <p className="text-gray-600 dark:text-gray-400 mb-4 line-clamp-3">
                          {blog.description}
                        </p>
                        
                        <button
                          onClick={() => navigate(`/blog/${blog._id}`)}
                          className="inline-flex items-center text-blue-600 dark:text-blue-400 font-medium hover:text-blue-800 dark:hover:text-blue-300 transition-colors"
                        >
                          Read More <span className="ml-1">→</span>
                        </button>
                      </div>
                      
                      {blog.tags && blog.tags.length > 0 && (
                        <div className="px-6 pb-4 flex flex-wrap gap-2">
                          {blog.tags.map((tag, index) => (
                            <span 
                              key={`${blog._id || blog.id}-tag-${index}`}
                              className="inline-block bg-gray-100 dark:bg-gray-700 rounded-full px-3 py-1 text-xs font-medium text-gray-700 dark:text-gray-300"
                            >
                              #{tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </>
          ) : (
            /* Single blog post view */
            <div className="max-w-4xl mx-auto bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden">
              <button
                onClick={handleBackClick}
                className="fixed top-24 right-4 md:right-8 z-10 p-3 bg-white dark:bg-gray-800 text-blue-600 dark:text-blue-400 rounded-full shadow-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-all"
                aria-label="Back to blogs"
              >
                <FaArrowLeft />
              </button>
              
              {selectedBlog.image && (
                <div className="w-full h-64 md:h-96 relative">
                  <img
                    src={selectedBlog.image}
                    alt={selectedBlog.title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end">
                    <div className="p-6 md:p-8 w-full">
                      <h1 className="text-2xl md:text-4xl font-bold text-white mb-4">
                        {selectedBlog.title}
                      </h1>
                      <div className="flex flex-wrap items-center text-sm text-gray-200 space-x-4">
                        {selectedBlog.author && (
                          <div className="flex items-center">
                            <FaUser className="mr-1" />
                            <span>{selectedBlog.author}</span>
                          </div>
                        )}
                        <div className="flex items-center">
                          <FaCalendarAlt className="mr-1" />
                          <span>{formatDate(selectedBlog.createdAt)}</span>
                        </div>
                        <div className="flex items-center">
                          <FaClock className="mr-1" />
                          <span>{getReadTime(selectedBlog.content)}</span>
                        </div>
                        <button className="flex items-center text-white bg-blue-600/80 px-3 py-1 rounded-full text-xs hover:bg-blue-600 transition-colors ml-auto">
                          <FaBookmark className="mr-1" />
                          Save
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
              
              <div className="p-6 md:p-8">
                {!selectedBlog.image && (
                  <>
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
                      {selectedBlog.title}
                    </h1>
                    <div className="flex flex-wrap items-center text-sm text-gray-500 dark:text-gray-400 mb-8 space-x-4">
                      {selectedBlog.author && (
                        <div className="flex items-center">
                          <FaUser className="mr-1" />
                          <span>{selectedBlog.author}</span>
                        </div>
                      )}
                      <div className="flex items-center">
                        <FaCalendarAlt className="mr-1" />
                        <span>{formatDate(selectedBlog.createdAt)}</span>
                      </div>
                      <div className="flex items-center">
                        <FaClock className="mr-1" />
                        <span>{getReadTime(selectedBlog.content)}</span>
                      </div>
                    </div>
                  </>
                )}
                
                <div
                  className="prose prose-lg max-w-none dark:prose-invert prose-headings:text-gray-900 dark:prose-headings:text-white prose-a:text-blue-600 dark:prose-a:text-blue-400"
                  dangerouslySetInnerHTML={{ __html: selectedBlog.content }}
                />
                
                {selectedBlog.tags && selectedBlog.tags.length > 0 && (
                  <div className="mt-12 pt-6 border-t border-gray-200 dark:border-gray-700">
                    <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-4">Tags</h3>
                    <div className="flex flex-wrap gap-2">
                      {selectedBlog.tags.map((tag, index) => (
                        <span 
                          key={`tag-${index}`}
                          className="inline-block bg-gray-100 dark:bg-gray-700 rounded-full px-3 py-1 text-sm font-medium text-gray-700 dark:text-gray-300"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </main>
      
      <Footer />
    </div>
  );
}
