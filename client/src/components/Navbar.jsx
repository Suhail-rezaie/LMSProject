import { useState, useEffect, useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import axiosInstance from "../axiosInstance";
import ThemeToggle from "../context/ThemeToggle";
import UserMenu from "./UserMenu";
import { FiMenu, FiX, FiSearch, FiHome, FiBookOpen, FiFileText, FiHelpCircle, FiCode, FiMail, FiChevronDown } from "react-icons/fi";

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [tutorials, setTutorials] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [tutorialDropdownOpen, setTutorialDropdownOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [tutorialsLoaded, setTutorialsLoaded] = useState(false);
  const [quizzes, setQuizzes] = useState([]);
  
  const location = useLocation();
  const tutorialDropdownRef = useRef(null);
  const searchInputRef = useRef(null);

  // Close tutorial dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (tutorialDropdownRef.current && !tutorialDropdownRef.current.contains(event.target)) {
        setTutorialDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Focus search input when opened
  useEffect(() => {
    if (searchOpen && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [searchOpen]);

  // Close menu when route changes
  useEffect(() => {
    setMenuOpen(false);
    setSearchOpen(false);
  }, [location.pathname]);

  // Fetch tutorials on mouse down
  const handleTutorialMouseDown = async () => {
    if (!tutorialsLoaded && !loading) {
      setLoading(true);
      setError(null);
      try {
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
          console.warn("[Navbar] API response for /api/tutorials was not an array or expected object structure:", response.data);
        }
        
        setTutorials(tutorialsData); // Ensure we always set an array
        setTutorialsLoaded(true);
        setError(null); // Clear error on success

      } catch (error) {
        console.error("Error fetching tutorials:", error);
        setError("Failed to load tutorials");
        setTutorials([]); // Set empty array on error
        setTutorialsLoaded(false); // Allow refetch on error
      } finally {
        setLoading(false);
      }
    }
    // Toggle dropdown regardless of fetch success/failure
    setTutorialDropdownOpen(!tutorialDropdownOpen);
  };

  // Handle search submission
  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      // In a real app, you would redirect to search results
      console.log("Searching for:", searchQuery);
      setSearchOpen(false);
    }
  };

  const isActive = (path) => {
    if (path === '/' && location.pathname === '/') return true;
    if (path !== '/' && location.pathname.startsWith(path)) return true;
    return false;
  };

  return (
    <header className="bg-white dark:bg-gray-900 shadow-md fixed w-full top-0 left-0 z-50 transition-colors duration-300">
      {/* Main Navbar */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <nav className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center text-xl font-bold text-purple-600 dark:text-purple-400 hover:text-purple-700 dark:hover:text-purple-300 transition-colors">
            <span className="font-mono mr-1">{"</>"}</span> 
            <span className="hidden sm:inline">MasterCoding</span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-2">
            <NavLink to="/" active={isActive('/')} icon={<FiHome size={16} />} label="Home" />
            
            {/* Tutorials Dropdown */}
            <div className="relative" ref={tutorialDropdownRef}>
              <button 
                className={`flex items-center px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  isActive('/tutorial') 
                    ? 'text-white bg-purple-600 hover:bg-purple-700' 
                    : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
                }`}
                onMouseDown={handleTutorialMouseDown}
              >
                <FiBookOpen size={16} className="mr-1" />
                <span>Tutorials</span>
                <FiChevronDown size={16} className={`ml-1 transform transition-transform ${tutorialDropdownOpen ? 'rotate-180' : ''}`} />
              </button>
              
              {tutorialDropdownOpen && (
                <div className="absolute left-0 mt-2 w-60 bg-white dark:bg-gray-800 rounded-md shadow-lg py-1 z-50 border dark:border-gray-700">
                  {loading ? (
                    <div className="px-4 py-2 text-sm text-gray-600 dark:text-gray-400">Loading tutorials...</div>
                  ) : error ? (
                    <div className="px-4 py-2 text-sm text-red-500">{error}</div>
                  ) : tutorials.length > 0 ? (
                    <>
                      <Link 
                        to="/tutorial" 
                        className="block px-4 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300"
                      >
                        All Tutorials
                      </Link>
                      <div className="border-t border-gray-200 dark:border-gray-700 my-1"></div>
                      {tutorials.map((tutorial) => (
                        <Link
                          key={tutorial._id}
                          to={`/tutorial/${tutorial._id}`}
                          className="block px-4 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300"
                        >
                          {tutorial.title}
                        </Link>
                      ))}
                    </>
                  ) : (
                    <div className="px-4 py-2 text-sm text-gray-600 dark:text-gray-400">No tutorials available</div>
                  )}
                </div>
              )}
            </div>
            
            <NavLink to="/blog" active={isActive('/blog')} icon={<FiFileText size={16} />} label="Blog" />
            <NavLink to="/quizzes" active={isActive('/quizzes')} icon={<FiHelpCircle size={16} />} label="Quizzes" />
            <NavLink to="/examples" active={isActive('/examples')} icon={<FiCode size={16} />} label="Examples" />
            <NavLink to="/contact" active={isActive('/contact')} icon={<FiMail size={16} />} label="Contact" />
          </div>

          {/* Right side controls */}
          <div className="flex items-center space-x-2">
            {/* Search button */}
            <button 
              onClick={() => setSearchOpen(!searchOpen)}
              className="p-2 rounded-full text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              aria-label="Search"
            >
              {searchOpen ? <FiX size={20} /> : <FiSearch size={20} />}
            </button>
            
            {/* Theme toggle */}
            <div className="hidden sm:block">
              <ThemeToggle />
            </div>
            
            {/* User Menu (replaces Login button) */}
            <div className="hidden sm:block">
              <UserMenu />
            </div>
            
            {/* Mobile menu button */}
            <button
              className="md:hidden p-2 rounded-full text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label="Menu"
            >
              {menuOpen ? <FiX size={20} /> : <FiMenu size={20} />}
            </button>
          </div>
        </nav>
      </div>
      
      {/* Search overlay */}
      {searchOpen && (
        <div className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm flex items-start justify-center pt-20 px-4">
          <div className="w-full max-w-2xl bg-white dark:bg-gray-800 rounded-xl shadow-2xl overflow-hidden">
            <form onSubmit={handleSearch} className="relative">
              <input
                ref={searchInputRef}
                type="text"
                placeholder="Search tutorials, blogs, examples..."
                className="w-full bg-white dark:bg-gray-800 text-gray-800 dark:text-white border-0 py-4 px-6 text-lg focus:outline-none focus:ring-0"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <button type="submit" className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200">
                <FiSearch size={20} />
              </button>
            </form>
            {searchQuery && (
              <div className="border-t border-gray-200 dark:border-gray-700 py-3 px-4">
                <div className="text-sm text-gray-500 dark:text-gray-400">Quick Links</div>
                <div className="mt-2 grid grid-cols-1 gap-2">
                  <Link to={`/search?q=${encodeURIComponent(searchQuery)}`} className="flex items-center p-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700">
                    <FiSearch className="mr-2 text-purple-500" />
                    <span>Search for "{searchQuery}"</span>
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Mobile menu */}
      <div 
        className={`fixed inset-0 z-30 transform transition-transform duration-300 ease-in-out ${
          menuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setMenuOpen(false)}></div>
        <div className="relative bg-white dark:bg-gray-900 h-full w-3/4 max-w-sm shadow-xl overflow-y-auto p-6">
          <div className="flex items-center justify-between mb-8">
            <Link 
              to="/" 
              className="text-xl font-bold text-purple-600 dark:text-purple-400"
              onClick={() => setMenuOpen(false)}
            >
              {"</>"} MasterCoding
            </Link>
            <button 
              className="text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-gray-100"
              onClick={() => setMenuOpen(false)}
            >
              <FiX size={24} />
            </button>
          </div>
          
          <nav className="space-y-1">
            <MobileNavLink to="/" icon={<FiHome size={20} />} label="Home" />
            <MobileNavLink to="/tutorial" icon={<FiBookOpen size={20} />} label="Tutorials" />
            <MobileNavLink to="/blog" icon={<FiFileText size={20} />} label="Blog" />
            <MobileNavLink to="/quizzes" icon={<FiHelpCircle size={20} />} label="Quizzes" />
            <MobileNavLink to="/examples" icon={<FiCode size={20} />} label="Examples" />
            <MobileNavLink to="/contact" icon={<FiMail size={20} />} label="Contact" />
          </nav>
          
          {tutorials.length > 0 && (
            <div className="mt-8">
              <div className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-3">Topics</div>
              <div className="space-y-1">
                {tutorials.slice(0, 5).map((tutorial) => (
                  <Link
                    key={tutorial._id}
                    to={`/tutorial/${tutorial._id}`}
                    className="block py-2 px-3 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-md"
                    onClick={() => setMenuOpen(false)}
                  >
                    {tutorial.title}
                  </Link>
                ))}
                {tutorials.length > 5 && (
                  <Link
                    to="/tutorial"
                    className="block py-2 px-3 text-sm text-purple-600 dark:text-purple-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-md font-medium"
                    onClick={() => setMenuOpen(false)}
                  >
                    View all topics...
                  </Link>
                )}
              </div>
            </div>
          )}
          
          <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-700">
            <ThemeToggle />
            <div className="mt-6">
              <UserMenu />
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}

// Desktop Nav Link Component
function NavLink({ to, active, icon, label }) {
  return (
    <Link
      to={to}
      className={`flex items-center px-3 py-2 rounded-md text-sm font-medium transition-colors ${
        active 
          ? 'text-white bg-purple-600 hover:bg-purple-700' 
          : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
      }`}
    >
      {icon && <span className="mr-1">{icon}</span>}
      {label}
    </Link>
  );
}

// Mobile Nav Link Component
function MobileNavLink({ to, icon, label }) {
  const location = useLocation();
  const active = to === '/' ? location.pathname === '/' : location.pathname.startsWith(to);
  
  return (
    <Link
      to={to}
      className={`flex items-center px-3 py-3 rounded-md ${
        active 
          ? 'text-purple-600 dark:text-purple-400 bg-purple-50 dark:bg-gray-800 font-medium' 
          : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
      }`}
    >
      {icon && <span className="mr-3">{icon}</span>}
      {label}
    </Link>
  );
}
