import { useState, useEffect, useCallback } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
// import axios from "axios"; // Unused, removing
import { FiChevronDown, FiChevronRight, FiCheck } from "react-icons/fi";
// import { tutorialService } from "../utils/api"; // Removed
import axiosInstance from "../axiosInstance"; // Added

export default function Sidebar({ topics = [], tutorialId, tutorial = null, currentTopicId = null }) {
  const { id = tutorialId } = useParams();
  const navigate = useNavigate();
  const [tutorialData, setTutorialData] = useState(tutorial);
  const [loading, setLoading] = useState(!tutorial);
  const [error, setError] = useState(null);
  const [expandedSections, setExpandedSections] = useState({});
  
  // Function to toggle section expansion
  const toggleSection = (sectionIndex) => {
    setExpandedSections(prev => ({
      ...prev,
      [sectionIndex]: !prev[sectionIndex]
    }));
  };

  // Initialize expanded sections when tutorial data is loaded
  useEffect(() => {
    if (tutorial?.subtitles) {
      // Expand the section containing the current topic by default
      const initialExpandedSections = {};
      
      tutorial.subtitles.forEach((subtitle, index) => {
        if (subtitle.topics.some(topic => topic._id === currentTopicId)) {
          initialExpandedSections[index] = true;
        } else {
          initialExpandedSections[index] = false;
        }
      });
      
      setExpandedSections(initialExpandedSections);
    }
  }, [tutorial, currentTopicId]);

  // Fetch tutorial data if not provided as prop
  useEffect(() => {
    if (tutorial) {
      setTutorialData(tutorial);
      setLoading(false);
      return;
    }
    
    const fetchTutorial = async () => {
      try {
        setLoading(true);
        setError(null);
        // const response = await tutorialService.getTutorialById(id); // Removed
        const response = await axiosInstance.get(`/api/tutorials/${id}`); // Added
        const data = response.data; // Added
        
        if (data) {
          setTutorialData(data);
          setLoading(false);
        } else {
          setError("Unable to load tutorial data");
          setLoading(false);
        }
      } catch (error) {
        console.error("Error fetching tutorial:", error);
        setError("Failed to load tutorial content.");
        setLoading(false);
      }
    };

    if (id && !tutorial) {
      fetchTutorial();
    }
  }, [id, tutorial]);

  // Calculate the global topic index for navigation
  const getGlobalTopicIndex = (subIndex, topicIndex) => {
    if (!tutorialData?.subtitles) return 0;
    
    let globalIndex = 0;
    for (let i = 0; i < subIndex; i++) {
      globalIndex += tutorialData.subtitles[i].topics?.length || 0;
    }
    
    return globalIndex + topicIndex;
  };

  // Handle topic click to fetch data
  const handleTopicClick = useCallback((topicId, globalTopicIndex) => {
    try {
      const tutId = tutorialData?._id || id;
      
      // Ensure we're using the correct tutorial ID and index
      if (!isNaN(globalTopicIndex) && globalTopicIndex >= 0) {
        // Check if we're already on this topic to prevent unnecessary navigation
        const currentPath = window.location.pathname;
        const targetPath = `/tutorial/${tutId}/topic/${globalTopicIndex}`;
        
       
        // Force navigation even if paths look the same - there might be params not reflected in pathname
        navigate(targetPath, { replace: true });
      } else {
        console.error(`Invalid topic index: ${globalTopicIndex}`);
      }
    } catch (error) {
      console.error("Error navigating to topic:", error);
    }
  }, [tutorialData, id, navigate]);

  if (error) {
    return (
      <div className="p-4 text-center">
        <div className="text-gray-600 dark:text-gray-400 mb-2">{error}</div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="p-4">
        <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-3/4 mb-6 animate-pulse"></div>
        {[1, 2, 3].map((i) => (
          <div key={i} className="mb-4">
            <div className="h-5 bg-gray-200 dark:bg-gray-700 rounded w-4/5 mb-2 animate-pulse"></div>
            <div className="ml-4 space-y-2">
              {[1, 2].map((j) => (
                <div key={j} className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-2/3 animate-pulse"></div>
              ))}
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <aside className="w-full h-full bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800">
      {/* Tutorial Title */}
      <div className="p-4 border-b border-gray-200 dark:border-gray-800">
        <h2 className="text-lg font-medium text-gray-900 dark:text-white truncate">
          {tutorialData?.title || "Tutorial"}
        </h2>
      </div>

      {/* Chapter/Topic List */}
      <nav className="p-4">
        {tutorialData?.subtitles && tutorialData.subtitles.length > 0 ? (
          <div className="space-y-2">
            {tutorialData.subtitles.map((subtitle, subIndex) => (
              <div key={subIndex} className="mb-2">
                {/* Chapter Header */}
                <button
                  onClick={() => toggleSection(subIndex)}
                  className="flex w-full items-center justify-between py-2 text-gray-900 dark:text-white text-left"
                >
                  <span className="font-medium">{subtitle.name}</span>
                  {expandedSections[subIndex] ? (
                    <FiChevronDown className="text-gray-500" size={18} />
                  ) : (
                    <FiChevronRight className="text-gray-500" size={18} />
                  )}
                </button>
                
                {/* Topics */}
                {expandedSections[subIndex] && (
                  <ul className="ml-4 mt-1 space-y-1">
                    {subtitle.topics.map((topic, topicIndex) => {
                      const globalTopicIndex = getGlobalTopicIndex(subIndex, topicIndex);
                      const isActive = topic._id === currentTopicId;
                      
                      return (
                        <li key={topicIndex}>
                          <button
                            onClick={() => handleTopicClick(topic._id, globalTopicIndex)}
                            className={`flex items-center py-2 px-2 text-sm rounded w-full text-left ${
                              isActive 
                                ? "bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 font-medium" 
                                : "text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800"
                            }`}
                          >
                            {isActive && (
                              <FiCheck className="mr-2 text-blue-600 dark:text-blue-400" size={14} />
                            )}
                            <span className="truncate">{topic.name}</span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-4">
            <p className="text-gray-500 dark:text-gray-400">No content available</p>
          </div>
        )}
      </nav>
    </aside>
  );
}
