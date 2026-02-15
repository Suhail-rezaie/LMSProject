import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { FaPython, FaJs, FaReact, FaCode, FaLaptopCode, FaDatabase, FaSpinner } from "react-icons/fa";
import axiosInstance from "../axiosInstance";

export default function TutorialShowcase() {
  const [tutorials, setTutorials] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Define tutorial icons mapping
  const tutorialIcons = {
    python: <FaPython className="text-blue-500 text-5xl mx-auto" />,
    javascript: <FaJs className="text-yellow-500 text-5xl mx-auto" />,
    react: <FaReact className="text-cyan-500 text-5xl mx-auto" />,
    default: <FaCode className="text-purple-500 text-5xl mx-auto" />
  };

  // Background color mapping
  const bgColors = {
    python: "from-blue-500 to-blue-700",
    javascript: "from-yellow-500 to-yellow-700",
    react: "from-cyan-500 to-cyan-700",
    database: "from-green-500 to-green-700",
    default: "from-purple-500 to-indigo-600"
  };

  useEffect(() => {
    const fetchTutorials = async () => {
      try {
        setLoading(true);
        const response = await axiosInstance.get('/api/tutorials');
        
        // Get tutorials data (handle different response structures)
        let tutorialsData = response.data.data || response.data || [];
        
        // Sort tutorials by view count (descending)
        tutorialsData = tutorialsData.sort((a, b) => (b.viewCount || 0) - (a.viewCount || 0));

        // Extract top 3 most viewed tutorials
        const topTutorials = tutorialsData.slice(0, 3).map(tutorial => {
          // Determine icon and background color based on tags or title
          const tag = (tutorial.tags && tutorial.tags[0]?.toLowerCase()) || '';
          const titleLower = tutorial.title?.toLowerCase() || '';
          
          let iconKey = 'default';
          if (tag.includes('python') || titleLower.includes('python')) iconKey = 'python';
          else if (tag.includes('javascript') || titleLower.includes('javascript') || titleLower.includes('js')) iconKey = 'javascript';
          else if (tag.includes('react') || titleLower.includes('react')) iconKey = 'react';
          
          return {
            id: tutorial._id,
            title: tutorial.title,
            description: tutorial.description || "Learn the fundamentals of this technology in our comprehensive tutorial series.",
            icon: tutorialIcons[iconKey],
            tag: tutorial.difficulty || "Popular",
            buttonText: "Start Learning",
            path: `/tutorial/${tutorial._id}/topic/0`,
            bgColor: bgColors[iconKey],
            viewCount: tutorial.viewCount || 0,
            estimatedDuration: tutorial.estimatedDuration || 45
          };
        });

        setTutorials(topTutorials);
        
        // Extract categories from all tutorials
        const categoryMap = tutorialsData.reduce((acc, tutorial) => {
          if (tutorial.tags && Array.isArray(tutorial.tags)) {
            tutorial.tags.forEach(tag => {
              if (!tag) return;
              if (!acc[tag]) {
                acc[tag] = { count: 1 };
              } else {
                acc[tag].count += 1;
              }
            });
          }
          return acc;
        }, {});
        
        // Create category objects
        const categoryData = Object.entries(categoryMap)
          .sort(([, a], [, b]) => b.count - a.count)
          .slice(0, 3)
          .map(([name, { count }], index) => {
            let icon = <FaCode />;
            let color = "bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-300";
            
            if (name.toLowerCase().includes('web') || name.toLowerCase().includes('frontend')) {
              icon = <FaLaptopCode />;
              color = "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300";
            } else if (name.toLowerCase().includes('data') || name.toLowerCase().includes('sql')) {
              icon = <FaDatabase />;
              color = "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300";
            }
            
            return { name, icon, count, color };
          });
          
        // If no categories were found, use fallback categories
        setCategories(categoryData.length > 0 ? categoryData : getFallbackCategories());
        
        setError(null);
      } catch (error) {
        console.error("Error fetching tutorials:", error);
        setError("Failed to load tutorials");
        
        // Use fallback data if API call fails
        setTutorials(getFallbackTutorials());
        setCategories(getFallbackCategories());
      } finally {
        setLoading(false);
      }
    };

    fetchTutorials();
  }, []);

  // Format minutes to hours and minutes
  const formatDuration = (minutes) => {
    const hrs = Math.floor(minutes / 60);
    const mins = minutes % 60;
    
    if (hrs === 0) return `${mins} mins`;
    if (mins === 0) return `${hrs} hrs`;
    return `${hrs}-${hrs + 1} hrs`;
  };

  // Fallback tutorials if API fails
  const getFallbackTutorials = () => [
    {
      id: 1,
      title: "Python Tutorials - 100 Days of Code",
      description:
        "Python is one of the most demanded programming languages in the job market. Surprisingly, it is equally easy to learn and master Python. Let's commit our 100 days of code to python!",
      icon: tutorialIcons.python,
      tag: "Popular",
      buttonText: "Start Learning",
      path: "/tutorial",
      bgColor: bgColors.python,
      viewCount: 1245,
      estimatedDuration: 780
    },
    {
      id: 2,
      title: "Ultimate JavaScript Course",
      description:
        "This latest JavaScript course covers everything from basics to advanced concepts. Get our handwritten notes completely free!",
      icon: tutorialIcons.javascript,
      tag: "Recommended",
      buttonText: "Start Learning",
      path: "/tutorial",
      bgColor: bgColors.javascript,
      viewCount: 875,
      estimatedDuration: 620
    },
    {
      id: 3,
      title: "React JS Tutorials",
      description:
        "React is a free and open-source front-end JavaScript library. This series will cover React from starting to the end!",
      icon: tutorialIcons.react,
      tag: "Hot",
      buttonText: "Start Learning",
      path: "/tutorial",
      bgColor: bgColors.react,
      viewCount: 630,
      estimatedDuration: 540
    },
  ];

  // Fallback categories if API fails
  const getFallbackCategories = () => [
    {
      name: "Programming",
      icon: <FaCode />,
      count: 42,
      color: "bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-300"
    },
    {
      name: "Web Dev",
      icon: <FaLaptopCode />,
      count: 38,
      color: "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300"
    },
    {
      name: "Database",
      icon: <FaDatabase />,
      count: 24,
      color: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300"
    }
  ];

  return (
    <section className="px-4 py-16 bg-gray-50 dark:bg-gray-900 dark:text-white">
      <div className="container mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-2">Popular Tutorials</h2>
          <p className="text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
            Explore our most viewed tutorials and start your learning journey today.
          </p>
        </div>

        {loading ? (
          <div className="flex justify-center items-center py-20">
            <FaSpinner className="animate-spin text-purple-600 mr-2" size={24} />
            <span className="text-gray-600 dark:text-gray-400">Loading tutorials...</span>
          </div>
        ) : (
          <>
            {/* Tutorial Categories */}
            <div className="flex flex-wrap justify-center gap-4 mb-12">
              {categories.map((category) => (
                <Link 
                  key={category.name}
                  to="/tutorial"
                  className={`flex items-center px-4 py-2 rounded-full ${category.color} transition hover:shadow-md`}
                >
                  <span className="mr-2">{category.icon}</span>
                  <span className="font-medium">{category.name}</span>
                  <span className="ml-2 px-2 py-0.5 bg-white dark:bg-gray-800 rounded-full text-xs font-bold">{category.count}</span>
                </Link>
              ))}
            </div>

            {/* Featured Tutorials */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {tutorials.map((tutorial) => (
                <div 
                  key={tutorial.id} 
                  className="bg-white dark:bg-gray-800 rounded-xl overflow-hidden shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
                >
                  <div className={`h-32 bg-gradient-to-r ${tutorial.bgColor} flex items-center justify-center p-6`}>
                    {tutorial.icon}
                  </div>
                  <div className="p-6">
                    <div className="flex justify-between items-center mb-3">
                      <span className="px-2 py-1 bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200 text-xs font-bold rounded-full">
                        {tutorial.tag}
                      </span>
                      
                      <span className="flex items-center text-gray-500 dark:text-gray-400 text-sm">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        {formatDuration(tutorial.estimatedDuration)}
                      </span>
                    </div>
                    
                    <h3 className="text-xl font-bold mb-2 text-gray-900 dark:text-white">{tutorial.title}</h3>
                    
                    <p className="text-gray-600 dark:text-gray-300 mb-6 line-clamp-3">
                      {tutorial.description}
                    </p>
                    
                    <div className="flex justify-between items-center mb-4">
                      <span className="text-xs text-gray-500 dark:text-gray-400">
                        {tutorial.viewCount.toLocaleString()} views
                      </span>
                    </div>
                    
                    <Link 
                      to={tutorial.path} 
                      className="block w-full text-center py-3 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-lg font-medium hover:from-purple-700 hover:to-indigo-700 transition shadow-md hover:shadow-lg"
                    >
                      {tutorial.buttonText}
                    </Link>
                  </div>
                </div>
              ))}
            </div>

            <div className="text-center mt-10">
              <Link 
                to="/tutorial" 
                className="inline-flex items-center px-6 py-3 bg-white dark:bg-gray-800 text-purple-600 dark:text-purple-400 font-medium rounded-lg shadow hover:shadow-md border border-gray-200 dark:border-gray-700 transition"
              >
                View All Tutorials
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 ml-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
              </Link>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
