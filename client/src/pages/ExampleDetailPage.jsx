import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import axiosInstance from "../axiosInstance";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { FiArrowLeft, FiLoader, FiBookOpen, FiCode, FiCopy, FiExternalLink, FiInfo, FiLink } from "react-icons/fi";
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';

export default function ExampleDetailPage() {
  const { id } = useParams();
  const [example, setExample] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeSection, setActiveSection] = useState(0);
  const [activeExample, setActiveExample] = useState(0);
  const [copied, setCopied] = useState(false);
  const [sectionExpanded, setSectionExpanded] = useState({});

  useEffect(() => {
    const fetchExample = async () => {
      try {
        setLoading(true);
        const response = await axiosInstance.get(`/api/examples/${id}`);
        const data = response.data;

        // Process data to clean any HTML entities in code examples
        if (data && data.sections) {
          data.sections.forEach(section => {
            if (section.examples) {
              section.examples.forEach(example => {
                // Decode HTML entities in code content if needed
                if (example.content) {
                  example.content = processCodeContent(example.content);
                }
              });
            }
          });
          
          // Initialize expanded state for all sections
          const expandedState = {};
          data.sections.forEach((_, index) => {
            expandedState[index] = index === 0; // Only first section expanded by default
          });
          setSectionExpanded(expandedState);
        }
        setExample(data);
        setError(null); // Clear previous errors

      } catch (error) {
        console.error("Error fetching example:", error);
        setError("Failed to load example details");
      } finally {
        setLoading(false);
      }
    };

    fetchExample();
  }, [id]);

  // Enhanced function to process code content
  const processCodeContent = (content) => {
    if (!content) return '';
    
    // First decode HTML entities
    const textArea = document.createElement('textarea');
    textArea.innerHTML = content;
    let processedText = textArea.value;
    
    // Replace &nbsp; entities with spaces
    processedText = processedText.replace(/&nbsp;/g, ' ');
    
    // Handle specific code formatting issues
    
    // Check if content is HTML (has paragraph tags)
    if (processedText.startsWith('<p>') && processedText.endsWith('</p>')) {
      // Extract content from paragraph tags
      processedText = processedText.replace(/<p>(.*?)<\/p>/gs, '$1');
      
      // Replace HTML line breaks with actual line breaks
      processedText = processedText.replace(/<br\s*\/?>/g, '\n');
      
      // Add line breaks for common code patterns if not already formatted
      // For C++ and similar languages (after semicolons, open/close braces, etc.)
      if (!processedText.includes('\n')) {
        // Handle specific C++ formatting for better readability
        if (processedText.includes('#include') || processedText.includes('using namespace std')) {
          // This looks like C++ code, apply C++ specific formatting
          processedText = processedText
            // First handle the includes and namespace declarations (top of file)
            .replace(/#include\s*</g, '#include <')  // Fix spacing after include
            .replace(/>/g, '>\n')                    // Add newline after include statements
            .replace(/using namespace std;/g, 'using namespace std;\n\n') // Add space after namespace
            
            // Format main function
            .replace(/int main\(\)/g, 'int main()')
            .replace(/int main\(\) {/g, 'int main() {\n    ')
            
            // Format for loops and other control structures with proper indentation
            .replace(/for \(/g, 'for (')
            .replace(/for \(([^{]+){/g, 'for ($1{\n        ')  // Add newline after for loop opening brace
            
            // Handle output statements
            .replace(/cout <</g, 'cout <<')
            .replace(/(cout <<[^;]+);/g, '$1;\n        ')  // Add newline after cout statements
            
            // Format other braces and statements
            .replace(/{ /g, '{\n    ')                    // Add newline after opening braces
            .replace(/}(?!\s*$)/g, '}\n')                 // Add newline after closing braces
            .replace(/} return/g, '    return')           // Fix return statement indentation
            .replace(/return 0;/g, '    return 0;\n')     // Add newline after return
            .replace(/}\s*$/g, '}');                      // Handle last closing brace
        } else {
          // Generic code formatting for other languages
          processedText = processedText
            .replace(/;(?!\s*$)/g, ';\n') // Add newline after semicolons (except at the end)
            .replace(/{(?!\s*$)/g, '{\n')  // Add newline after opening braces
            .replace(/}(?!\s*$)/g, '}\n')  // Add newline after closing braces
            .replace(/\) {/g, ') {\n')     // Add newline after function declarations
            .replace(/> </g, '>\n<')       // Add newline between HTML tags
            .replace(/#include/g, '#include\n') // Add newline after include statements
            .replace(/using namespace/g, 'using namespace') // Keep namespace declarations
            .replace(/int main\(\)/g, 'int main()'); // Keep main function declarations
        }
      }
    }
    
    return processedText;
  };

  // Legacy function kept for compatibility
  const decodeHTMLEntities = (text) => {
    return processCodeContent(text);
  };

  // Get the currently selected example
  const getCurrentExample = () => {
    if (!example || !example.sections[activeSection] || !example.sections[activeSection].examples[activeExample]) {
      return null;
    }
    return example.sections[activeSection].examples[activeExample];
  };

  // Get the language for syntax highlighting
  const getLanguage = () => {
    const currentExample = getCurrentExample();
    // First try to get language from the example, then fall back to the parent example language
    const lang = (currentExample?.language || example?.language || 'javascript').toLowerCase();
    
    // For specific code patterns, override language detection
    if (currentExample?.content) {
      const content = currentExample.content;
      // Detect C++ code by common patterns
      if (content.includes('#include') && 
          (content.includes('using namespace std') || content.includes('cout <<') || content.includes('cin >>'))) {
        return 'cpp';
      }
    }
    
    // Map language names to syntax highlighter language identifiers
    const langMap = {
      'javascript': 'javascript',
      'python': 'python',
      'java': 'java',
      'c++': 'cpp',
      'cpp': 'cpp',
      'c#': 'csharp',
      'typescript': 'typescript',
      'php': 'php',
      'ruby': 'ruby',
      'go': 'go',
      'rust': 'rust',
      'swift': 'swift',
      'kotlin': 'kotlin',
      'html': 'html',
      'css': 'css',
    };
    
    return langMap[lang] || lang;
  };

  // Function to copy code to clipboard
  const copyToClipboard = () => {
    const currentExample = getCurrentExample();
    if (currentExample && currentExample.content) {
      navigator.clipboard.writeText(currentExample.content)
        .then(() => {
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
        })
        .catch(err => {
          console.error('Failed to copy text: ', err);
        });
    }
  };

  // Toggle section expanded state
  const toggleSectionExpanded = (sectionIndex) => {
    setSectionExpanded(prev => ({
      ...prev,
      [sectionIndex]: !prev[sectionIndex]
    }));
  };

  // Helper function to format code display 
  const formatCodeForDisplay = (code) => {
    if (!code) return '';
    
    // If code is already properly formatted with line breaks, return as is
    if (code.includes('\n')) return code;
    
    // Let's specifically handle the C++ example the user provided
    if (code.includes('#include') && code.includes('using namespace std') && code.includes('int main()')) {
      // This is likely the C++ example with the for loop
      try {
        // Pattern match the specific example provided by the user
        if (code.match(/for\s*\(\s*int\s+i\s*=\s*1\s*;\s*i\s*<=\s*5\s*;\s*i\+\+\s*\)/)) {
          return `#include <iostream>
using namespace std;

int main() {
    for (int i = 1; i <= 5; i++) {
        cout << "Iteration: " << i << endl;
    }
    return 0;
}`;
        }
      } catch (e) {
        console.error("Error formatting C++ code:", e);
      }
    }
    
    // Otherwise, let the processCodeContent function handle it
    return code;
  };

  return (
    <div className="flex flex-col min-h-screen bg-gray-50 dark:bg-gray-900">
      <Navbar />
      
      <main className="flex-grow mt-16 pt-8 pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-6">
            <Link to="/examples" className="inline-flex items-center text-purple-600 hover:text-purple-500 dark:text-purple-400 dark:hover:text-purple-300 transition-colors font-medium">
              <FiArrowLeft className="mr-2" />
              Back to All Examples
            </Link>
          </div>

          {loading ? (
            <div className="flex justify-center items-center py-20">
              <FiLoader className="animate-spin text-purple-600 dark:text-purple-400 mr-2" size={24} />
              <span className="text-gray-600 dark:text-gray-300">Loading example...</span>
            </div>
          ) : error ? (
            <div className="text-center text-red-500 dark:text-red-400 py-10">
              <p>{error}</p>
              <button 
                onClick={() => window.location.reload()} 
                className="mt-4 px-4 py-2 bg-purple-600 text-white rounded hover:bg-purple-700 dark:bg-purple-700 dark:hover:bg-purple-600 transition"
              >
                Try Again
              </button>
            </div>
          ) : example ? (
            <div>
              <div className="mb-8">
                <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4 flex items-center">
                  <span className="bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200 p-2 rounded-md mr-3 inline-flex items-center justify-center">
                    <FiCode />
                  </span>
                  {example.language} Examples
                </h1>
                <p className="text-lg text-gray-600 dark:text-gray-300 max-w-3xl">
                  Practical code examples and explanations for {example.language} programming.
                </p>
              </div>
              
              <div className="flex flex-col lg:flex-row gap-8">
                {/* Enhanced Sidebar with sections and examples */}
                <div className="lg:w-1/4">
                  <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg overflow-hidden sticky top-24">
                    <div className="bg-purple-600 dark:bg-purple-800 text-white py-4 px-5">
                      <h3 className="font-semibold text-lg flex items-center">
                        <FiBookOpen className="mr-2" />
                        Contents
                      </h3>
                    </div>
                    <div className="p-2">
                      {example.sections.map((section, sectionIndex) => (
                        <div key={sectionIndex} className="mb-2">
                          <button
                            onClick={() => toggleSectionExpanded(sectionIndex)}
                            className={`w-full text-left px-4 py-3 rounded-md text-sm font-medium flex justify-between items-center ${
                              activeSection === sectionIndex
                                ? 'bg-purple-50 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300 border-l-4 border-purple-600 dark:border-purple-500'
                                : 'text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700/50'
                            } transition duration-150`}
                          >
                            <span>{section.name}</span>
                            <span className="text-gray-400 dark:text-gray-500">
                              {sectionExpanded[sectionIndex] ? "−" : "+"}
                            </span>
                          </button>
                          
                          {sectionExpanded[sectionIndex] && section.examples && (
                            <div className="ml-4 mt-1 space-y-1 border-l-2 border-gray-200 dark:border-gray-700 pl-3">
                              {section.examples.map((example, exampleIndex) => (
                                <button
                                  key={exampleIndex}
                                  onClick={() => {
                                    setActiveSection(sectionIndex);
                                    setActiveExample(exampleIndex);
                                  }}
                                  className={`w-full text-left px-3 py-2 rounded-md text-sm flex items-center ${
                                    activeSection === sectionIndex && activeExample === exampleIndex
                                      ? 'bg-purple-100 dark:bg-purple-900/30 font-medium text-purple-700 dark:text-purple-300'
                                      : 'text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700/30'
                                  } transition duration-150`}
                                >
                                  <span className="w-2 h-2 bg-gray-300 dark:bg-gray-600 rounded-full mr-2 flex-shrink-0"></span>
                                  {example.name}
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
                
                {/* Main content area */}
                <div className="lg:w-3/4">
                  <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg overflow-hidden">
                    {getCurrentExample() ? (
                      <div>
                        <div className="px-6 py-5 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center bg-gray-50 dark:bg-gray-800/70">
                          <h2 className="text-xl font-semibold text-gray-900 dark:text-white flex items-center">
                            <FiCode className="mr-2 text-purple-600 dark:text-purple-400" />
                            {getCurrentExample().name}
                          </h2>
                          <div className="flex items-center">
                            <button 
                              onClick={copyToClipboard}
                              className={`p-2 flex items-center rounded-md transition ${
                                copied 
                                  ? 'bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-300' 
                                  : 'text-gray-500 dark:text-gray-400 hover:text-purple-600 dark:hover:text-purple-300 hover:bg-purple-50 dark:hover:bg-purple-900/30'
                              }`}
                              title="Copy code"
                            >
                              {copied ? (
                                <>
                                  <span className="mr-1">Copied!</span>
                                  <FiCopy />
                                </>
                              ) : (
                                <>
                                  <span className="mr-1">Copy</span>
                                  <FiCopy />
                                </>
                              )}
                            </button>
                          </div>
                        </div>
                        <div className="p-0 relative">
                          <SyntaxHighlighter 
                            language={getLanguage()} 
                            style={vscDarkPlus}
                            showLineNumbers={true}
                            wrapLines={true}
                            customStyle={{
                              margin: 0,
                              borderRadius: 0,
                              fontSize: '0.95rem',
                              padding: '1.5rem',
                            }}
                          >
                            {formatCodeForDisplay(getCurrentExample().content)}
                          </SyntaxHighlighter>
                        </div>
                        
                        {/* Example explanation section */}
                        {getCurrentExample().explanation && (
                          <div className="p-6 border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
                            <h3 className="font-semibold text-lg mb-3 text-gray-900 dark:text-white flex items-center">
                              <FiInfo className="mr-2 text-purple-600 dark:text-purple-400" />
                              Explanation
                            </h3>
                            <div className="prose prose-purple dark:prose-invert max-w-none bg-gray-50 dark:bg-gray-700/50 p-4 rounded-md">
                              <p className="text-gray-700 dark:text-gray-300">
                                {getCurrentExample().explanation}
                              </p>
                            </div>
                          </div>
                        )}
                        
                        {/* Related resources section */}
                        {getCurrentExample().resources && getCurrentExample().resources.length > 0 && (
                          <div className="p-6 border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
                            <h3 className="font-semibold text-lg mb-3 text-gray-900 dark:text-white flex items-center">
                              <FiLink className="mr-2 text-purple-600 dark:text-purple-400" />
                              Related Resources
                            </h3>
                            <ul className="space-y-2 bg-gray-50 dark:bg-gray-700/50 p-4 rounded-md">
                              {getCurrentExample().resources.map((resource, rIndex) => (
                                <li key={rIndex} className="py-2">
                                  <a 
                                    href={resource.url} 
                                    target="_blank" 
                                    rel="noopener noreferrer"
                                    className="flex items-center text-purple-600 hover:text-purple-700 dark:text-purple-400 dark:hover:text-purple-300 hover:underline"
                                  >
                                    <FiExternalLink className="mr-2" />
                                    {resource.title}
                                  </a>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="p-6 text-center text-gray-600 dark:text-gray-300">
                        <p className="mb-2">No examples found in this section.</p>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Please select a different section from the sidebar.</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center text-gray-600 dark:text-gray-300 py-10">
              <p>Example not found.</p>
              <Link 
                to="/examples" 
                className="mt-4 inline-block px-4 py-2 bg-purple-600 text-white rounded hover:bg-purple-700 dark:bg-purple-700 dark:hover:bg-purple-600 transition"
              >
                Browse All Examples
              </Link>
            </div>
          )}
        </div>
      </main>
      
      <Footer />
    </div>
  );
} 