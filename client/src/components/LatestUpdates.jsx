import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { FaClock, FaBell, FaArrowRight, FaSpinner } from "react-icons/fa";
import axiosInstance from "../axiosInstance";

export default function LatestUpdates() {
  const [updates, setUpdates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Function to fetch and combine the latest tutorials and blogs
    const fetchUpdates = async () => {
      try {
        setLoading(true);
        // Fetch tutorials and blogs in parallel
        const [tutorialsResponse, blogsResponse] = await Promise.all([
          axiosInstance.get('/api/tutorials'),
          axiosInstance.get('/api/blogs').catch(err => {
            console.error("Error fetching blogs:", err);
            return { data: [] };
          })
        ]);

        // Extract tutorials data (handle different response structures)
        const tutorials = tutorialsResponse.data.data || tutorialsResponse.data || [];
        
        // Map tutorials to a common update format
        const tutorialUpdates = tutorials.map(tutorial => ({
          id: tutorial._id,
          title: tutorial.title,
          description: tutorial.description || "Learn the latest in this comprehensive tutorial",
          date: tutorial.createdAt || tutorial.updatedAt,
          timestamp: new Date(tutorial.createdAt || tutorial.updatedAt).getTime(),
          type: "New Tutorial",
          link: `/tutorial/${tutorial._id}/topic/0`,
          tag: tutorial.tags?.[0] || "Tutorial"
        }));

        // Extract blog data if available
        const blogs = blogsResponse.data || [];
        
        // Map blogs to the same update format
        const blogUpdates = blogs.map(blog => ({
          id: blog._id,
          title: blog.title,
          description: blog.description,
          date: blog.createdAt || blog.updatedAt,
          timestamp: new Date(blog.createdAt || blog.updatedAt).getTime(),
          type: "New Article",
          link: `/blog/${blog._id}`,
          tag: "Blog"
        }));

        // Combine all updates
        const allUpdates = [...tutorialUpdates, ...blogUpdates];
        
        // Sort by date (most recent first)
        const sortedUpdates = allUpdates.sort((a, b) => b.timestamp - a.timestamp);
        
        // Take only the 4 most recent updates
        const recentUpdates = sortedUpdates.slice(0, 4).map(update => ({
          ...update,
          date: formatTimeAgo(update.date)
        }));

        console.log("Fetched updates:", recentUpdates);
        
        setUpdates(recentUpdates);
        setError(null);
      } catch (error) {
        console.error("Error fetching updates:", error);
        setError("Failed to load updates");
        // Fallback to demo content if API fails
        setUpdates(getDemoUpdates());
      } finally {
        setLoading(false);
      }
    };

    fetchUpdates();
  }, []);

  // Format a date as "X time ago"
  const formatTimeAgo = (dateString) => {
    if (!dateString) return "Recently";
    
    const now = new Date();
    const date = new Date(dateString);
    const seconds = Math.floor((now - date) / 1000);
    
    // Time intervals in seconds
    const intervals = {
      year: 31536000,
      month: 2592000,
      week: 604800,
      day: 86400,
      hour: 3600,
      minute: 60
    };
    
    for (const [unit, secondsInUnit] of Object.entries(intervals)) {
      const interval = Math.floor(seconds / secondsInUnit);
      if (interval >= 1) {
        return interval === 1 ? `1 ${unit} ago` : `${interval} ${unit}s ago`;
      }
    }
    
    return "Just now";
  };

  // Demo updates as fallback when API fails
  const getDemoUpdates = () => {
    return [
      {
        id: "demo1",
        title: "New Python Data Analysis Tutorial Series",
        description: "Learn how to analyze data with Pandas and visualize results with Matplotlib",
        date: "2 days ago",
        type: "New Tutorial",
        link: "/tutorial",
        tag: "Python"
      },
      {
        id: "demo2",
        title: "Updated React Hooks Tutorial",
        description: "We've completely revamped our React Hooks tutorial with the latest best practices",
        date: "1 week ago",
        type: "Update",
        link: "/tutorial",
        tag: "React"
      },
      {
        id: "demo3",
        title: "New JavaScript ES2022 Features",
        description: "Learn about the latest JavaScript features and how to use them in your projects",
        date: "2 weeks ago",
        type: "New Tutorial",
        link: "/tutorial",
        tag: "JavaScript"
      },
      {
        id: "demo4",
        title: "MongoDB Aggregation Pipeline Deep Dive",
        description: "Master advanced data aggregation techniques in MongoDB",
        date: "3 weeks ago",
        type: "New Article",
        link: "/blog",
        tag: "Database"
      }
    ];
  };

  return (
    <section className="py-12 px-4 bg-white dark:bg-gray-900">
      <div className="container mx-auto">
        <div className="flex flex-col md:flex-row items-center justify-between mb-10">
          <div className="flex items-center">
            <FaBell className="text-purple-600 dark:text-purple-400 mr-3 text-xl" />
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
              Latest Updates
            </h2>
          </div>
          <Link
            to="/blog"
            className="mt-4 md:mt-0 flex items-center text-purple-600 dark:text-purple-400 hover:text-purple-700 dark:hover:text-purple-300 font-medium"
          >
            View all updates <FaArrowRight className="ml-2" />
          </Link>
        </div>

        {loading ? (
          <div className="flex justify-center items-center py-20">
            <FaSpinner className="animate-spin text-purple-600 mr-2" size={24} />
            <span className="text-gray-600 dark:text-gray-400">Loading updates...</span>
          </div>
        ) : error ? (
          <div className="text-center py-8">
            <p className="text-red-500 dark:text-red-400">{error}</p>
            <p className="text-gray-600 dark:text-gray-400 mt-2">Showing sample updates instead</p>
          </div>
        ) : updates.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-gray-600 dark:text-gray-400">No recent updates found.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {updates.map((update) => (
              <Link
                key={update.id}
                to={update.link}
                className="bg-gray-50 dark:bg-gray-800 rounded-lg p-5 hover:shadow-md transition-all border border-gray-100 dark:border-gray-700 hover:border-purple-200 dark:hover:border-purple-800"
              >
                <div className="flex items-center justify-between mb-3">
                  <span className={`px-3 py-1 text-xs font-semibold rounded-full 
                    ${update.type === 'New Tutorial'
                      ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300' 
                      : update.type === 'Update'
                        ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300'
                        : 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300'
                    }`}
                  >
                    {update.type}
                  </span>
                  <span className="text-xs text-gray-500 dark:text-gray-400 flex items-center">
                    <FaClock className="mr-1" /> {update.date}
                  </span>
                </div>
                
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">
                  {update.title}
                </h3>
                
                <p className="text-gray-600 dark:text-gray-400 text-sm mb-3 line-clamp-2">
                  {update.description}
                </p>
                
                <div className="flex items-center">
                  <span className="text-xs px-2 py-1 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-md">
                    {update.tag}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
} 