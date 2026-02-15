import { useState, useEffect, useCallback, useRef } from "react";
import { useParams, useNavigate, Link, useLocation } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { vscDarkPlus } from "react-syntax-highlighter/dist/esm/styles/prism";
import axiosInstance from "../axiosInstance";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { FiArrowRight, FiArrowLeft } from "react-icons/fi";

export default function TopicPage() {
  const { id, topicIndex: topicIndexFromUrl } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const [tutorial, setTutorial] = useState(null);
  const [currentTopic, setCurrentTopic] = useState(null);
  const [allTopics, setAllTopics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Create a derived state for the topic index
  const topicIndex = topicIndexFromUrl !== undefined ? parseInt(topicIndexFromUrl, 10) : 0;
  
  // Debug logging for URL parameters
  useEffect(() => {
    
  }, [id, topicIndexFromUrl, topicIndex]);

  // Fetch tutorial data - only when the tutorial ID changes
  useEffect(() => {
    let isMounted = true;
    
    const fetchTutorial = async () => {
      if (!isMounted) return;
      
      setError(null);
      setLoading(true);
      try {
        const response = await axiosInstance.get(`/api/tutorials/${id}`);
        const tutorialData = response.data.data;

        if (!isMounted) return;

        if (!tutorialData) {
          setError("Tutorial not found.");
          setLoading(false);
          return;
        }

        if (!tutorialData.subtitles || !Array.isArray(tutorialData.subtitles)) {
          setError("Invalid tutorial structure (missing or non-array subtitles).");
          setLoading(false);
          return;
        }

        // Ensure that topics and their content are properly extracted
        const topics = tutorialData.subtitles.flatMap(subtitle => {
          if (!subtitle.topics || !Array.isArray(subtitle.topics)) {
            return [];
          }
          return subtitle.topics.map(topic => ({
            ...topic,
            subtitleId: subtitle._id,
            subtitleName: subtitle.name
          }));
        });
        
        if (topics.length === 0) {
          setError("No topics found in this tutorial.");
          setLoading(false);
          return;
        }

        setTutorial(tutorialData);
        setAllTopics(topics);
        
        // We'll handle setting the current topic in another useEffect
      } catch (error) {
        if (!isMounted) return;
        console.error("Error fetching tutorial:", error);
        setError(`Failed to load tutorial content: ${error.message}`);
        setLoading(false);
      }
    };

    fetchTutorial();
    
    return () => {
      isMounted = false;
    };
  }, [id]);

  // Update current topic when topicIndex changes or when allTopics is populated
  useEffect(() => {
    if (allTopics.length === 0) {
        if (!loading) {
        }
        return;
    } 
    
    if (topicIndex < 0 || topicIndex >= allTopics.length) {
      navigate(`/tutorial/${id}/topic/0`, { replace: true });
    } else {
      const selectedTopic = allTopics[topicIndex];
      setCurrentTopic(selectedTopic);
      setLoading(false);
    }
  }, [topicIndex, allTopics, id, navigate, loading]);

  // Handle previous topic navigation
  const handlePrevTopic = () => {
    if (!tutorial || allTopics.length === 0) return;
    
    const currentIndex = topicIndex || 0;
    if (currentIndex > 0) {
      const newIndex = currentIndex - 1;
      navigate(`/tutorial/${id}/topic/${newIndex}`, { replace: true });
    }
  };

  // Handle next topic navigation
  const handleNextTopic = () => {
    if (!tutorial || allTopics.length === 0) return;
    
    const currentIndex = topicIndex || 0;
    if (currentIndex < allTopics.length - 1) {
      const newIndex = currentIndex + 1;
      navigate(`/tutorial/${id}/topic/${newIndex}`, { replace: true });
    }
  };

  const renderContent = (content) => {
     
    if (!content) {
      return <p className="text-gray-600 dark:text-gray-300">No content available for this topic.</p>;
    }

    try {
      // Check if the content is in HTML format
      if (content.includes('<pre><code class=') || content.includes('<p>')) {
        // Extract code blocks and other content
        const result = [];
        let lastIndex = 0;
        let index = 0;
        
        // Use regex to find code blocks
        const regex = /<pre><code class=['"]language-(\w+)['"]>([\s\S]*?)<\/code><\/pre>/g;
        let match;
        
        while ((match = regex.exec(content)) !== null) {
          // Add text before the code block
          if (match.index > lastIndex) {
            const textBefore = content.substring(lastIndex, match.index);
            result.push(
              <div key={`text-${index}`} className="text-gray-800 dark:text-gray-200" dangerouslySetInnerHTML={{ __html: textBefore }} />
            );
          }
          
          // Extract language and code
          const language = match[1];
          const code = match[2].replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
          
          // Add the code block with syntax highlighting
          result.push(
            <div key={`code-${index}`} className="relative my-6">
              <div className="absolute right-2 top-2">
                <button
                  onClick={() => navigator.clipboard.writeText(code)}
                  className="text-xs bg-gray-700 hover:bg-gray-600 text-white px-2 py-1 rounded"
                >
                  Copy
                </button>
              </div>
              <SyntaxHighlighter
                language={language}
                style={vscDarkPlus}
                className="rounded-lg shadow-md overflow-hidden"
              >
                {code}
              </SyntaxHighlighter>
            </div>
          );
          
          lastIndex = match.index + match[0].length;
          index++;
        }
        
        // Add any remaining text after the last code block
        if (lastIndex < content.length) {
          const textAfter = content.substring(lastIndex);
          result.push(
            <div key={`text-${index}`} className="text-gray-800 dark:text-gray-200" dangerouslySetInnerHTML={{ __html: textAfter }} />
          );
        }
        
        return <div className="content-wrapper">{result}</div>;
      } else {
        // If it's not HTML, treat it as markdown
        return (
          <ReactMarkdown
            children={content}
            components={{
              code({ node, inline, className, children, ...props }) {
                const match = /language-(\w+)/.exec(className || "");
                return !inline && match ? (
                  <div className="relative">
                    <div className="absolute right-2 top-2">
                      <button
                        onClick={() => navigator.clipboard.writeText(String(children))}
                        className="text-xs bg-gray-700 hover:bg-gray-600 text-white px-2 py-1 rounded"
                      >
                        Copy
                      </button>
                    </div>
                    <SyntaxHighlighter
                      children={String(children).replace(/\n$/, "")}
                      style={vscDarkPlus}
                      language={match[1]}
                      PreTag="div"
                      className="rounded-md my-4"
                      {...props}
                    />
                  </div>
                ) : (
                  <code className="bg-gray-100 dark:bg-gray-800 px-1 py-0.5 rounded text-gray-800 dark:text-gray-200" {...props}>
                    {children}
                  </code>
                );
              },
              p: ({ node, ...props }) => <p className="text-gray-800 dark:text-gray-200" {...props} />,
              h1: ({ node, ...props }) => <h1 className="text-gray-900 dark:text-gray-100 font-bold text-2xl mt-6 mb-4" {...props} />,
              h2: ({ node, ...props }) => <h2 className="text-gray-900 dark:text-gray-100 font-bold text-xl mt-5 mb-3" {...props} />,
              h3: ({ node, ...props }) => <h3 className="text-gray-900 dark:text-gray-100 font-bold text-lg mt-4 mb-2" {...props} />,
              h4: ({ node, ...props }) => <h4 className="text-gray-900 dark:text-gray-100 font-semibold mt-4 mb-2" {...props} />,
              ul: ({ node, ...props }) => <ul className="list-disc pl-5 my-4 text-gray-800 dark:text-gray-200" {...props} />,
              ol: ({ node, ...props }) => <ol className="list-decimal pl-5 my-4 text-gray-800 dark:text-gray-200" {...props} />,
              li: ({ node, ...props }) => <li className="my-1 text-gray-800 dark:text-gray-200" {...props} />,
              a: ({ node, ...props }) => <a className="text-blue-600 dark:text-blue-400 hover:underline" {...props} />,
              blockquote: ({ node, ...props }) => <blockquote className="border-l-4 border-gray-300 dark:border-gray-700 pl-4 my-4 italic text-gray-700 dark:text-gray-300" {...props} />
            }}
          />
        );
      }
    } catch (error) {
      return (
        <div className="p-4 border border-red-300 bg-red-50 dark:bg-red-900/20 rounded-md">
          <p className="text-red-600 dark:text-red-400">Error rendering content.</p>
          <pre className="mt-2 text-sm overflow-auto text-gray-800 dark:text-gray-200">{content}</pre>
        </div>
      );
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col min-h-screen">
        <Navbar />
        <div className="flex flex-grow pt-16">
          <div className="w-1/4 border-r border-gray-200 dark:border-gray-800">
            {/* Sidebar skeleton */}
            <div className="animate-pulse p-4">
              <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-3/4 mb-4"></div>
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <div key={i}>
                    <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/2 mb-2"></div>
                    <div className="space-y-2 ml-4">
                      {[1, 2].map((j) => (
                        <div key={j} className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-3/4"></div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div className="w-3/4 p-6">
            {/* Content skeleton */}
            <div className="animate-pulse">
              <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-1/2 mb-6"></div>
              <div className="space-y-4">
                {[1, 2, 3, 4, 5].map((i) => (
                  <div key={i} className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-full"></div>
                ))}
                <div className="h-32 bg-gray-200 dark:bg-gray-700 rounded w-full my-6"></div>
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-full"></div>
                ))}
              </div>
            </div>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col min-h-screen">
        <Navbar />
        <div className="flex items-center justify-center flex-grow pt-16">
          <div className="text-center p-6 max-w-md">
            <h2 className="text-2xl font-bold text-red-600 dark:text-red-400 mb-4">
              Error Loading Tutorial
            </h2>
            <p className="text-gray-700 dark:text-gray-300 mb-6">{error}</p>
            <Link 
              to="/tutorial" 
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
            >
              Back to Tutorials
            </Link>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  const hasPrevTopic = topicIndex > 0;
  const hasNextTopic = topicIndex < allTopics.length - 1;

  return (
    <div className="flex flex-col min-h-screen bg-white dark:bg-gray-900">
      <Navbar />
      
      <div className="flex flex-grow pt-16">
        {/* Sidebar */}
        <div className="hidden md:block w-1/4 border-r border-gray-200 dark:border-gray-800 h-[calc(100vh-64px)] overflow-y-auto">
          <Sidebar 
            tutorial={tutorial} 
            tutorialId={id}
            currentTopicId={currentTopic?._id}
          />
        </div>

        {/* Main Content */}
        <div className="w-full md:w-3/4 h-[calc(100vh-64px)] overflow-y-auto">
          <div className="p-4 md:p-8 max-w-4xl mx-auto">
            {/* Mobile Sidebar Toggle for Small Screens */}
            <div className="md:hidden mb-4">
              {/* You can implement a mobile sidebar toggle here if needed */}
            </div>
            
            {/* Topic Header */}
            <div className="mb-6 pb-4 border-b border-gray-200 dark:border-gray-800">
              <div className="flex items-center mb-2">
                <Link 
                  to="/tutorial"
                  className="text-blue-600 dark:text-blue-400 hover:underline text-sm"
                >
                  Tutorials
                </Link>
                <span className="mx-2 text-gray-400">/</span>
                <span className="text-gray-600 dark:text-gray-400 text-sm truncate">
                  {tutorial?.title}
                </span>
              </div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                {currentTopic?.name}
              </h1>
            </div>

            {/* Topic Content */}
            <div className="prose dark:prose-invert prose-blue max-w-none text-gray-800 dark:text-gray-200">
              {currentTopic?.content ? (
                renderContent(currentTopic.content)
              ) : (
                <div>
                  <p className="text-gray-600 dark:text-gray-300 mb-4">
                    {currentTopic ? 'Content for this topic is not available.' : 'Select a topic to view content.'}
                  </p>
                </div>
              )}
            </div>

            {/* Navigation Buttons */}
            <div className="mt-10 flex justify-between border-t border-gray-200 dark:border-gray-800 pt-6">
              <button
                onClick={handlePrevTopic}
                disabled={!hasPrevTopic}
                className={`flex items-center px-4 py-2 rounded-md text-sm font-medium ${
                  hasPrevTopic
                    ? "bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
                    : "bg-gray-100 text-gray-400 dark:bg-gray-800 dark:text-gray-500 cursor-not-allowed"
                }`}
              >
                <FiArrowLeft className="mr-2" />
                Previous
              </button>
              <button
                onClick={handleNextTopic}
                disabled={!hasNextTopic}
                className={`flex items-center px-4 py-2 rounded-md text-sm font-medium ${
                  hasNextTopic
                    ? "bg-blue-600 text-white hover:bg-blue-700 dark:bg-blue-700 dark:hover:bg-blue-800"
                    : "bg-gray-100 text-gray-400 dark:bg-gray-800 dark:text-gray-500 cursor-not-allowed"
                }`}
              >
                Next
                <FiArrowRight className="ml-2" />
              </button>
            </div>
          </div>
        </div>
      </div>
      
      <Footer />
    </div>
  );
}
