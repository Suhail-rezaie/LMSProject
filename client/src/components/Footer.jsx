import { FaFacebookF, FaTwitter, FaLinkedinIn, FaGithub } from "react-icons/fa";

const Footer = () => {
  return (
    <footer className="bg-gray-100 dark:bg-gray-900 text-gray-900 dark:text-white py-12 shadow-lg transition-all duration-300">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center md:text-left">
          {/* Brand Section */}
          <div>
            <h2 className="text-3xl font-bold">MasterCoding</h2>
            <p className="text-gray-600 dark:text-gray-400 mt-2 max-w-xs">
              Learn coding with free courses, tutorials, and projects.
            </p>
          </div>

          {/* Navigation Links */}
          <div className="flex flex-col space-y-3">
            <a
              href="#"
              className="text-gray-700 dark:text-gray-300 hover:text-purple-600 dark:hover:text-purple-400 transition-all duration-200"
            >
              Home
            </a>
            <a
              href="#"
              className="text-gray-700 dark:text-gray-300 hover:text-purple-600 dark:hover:text-purple-400 transition-all duration-200"
            >
              Courses
            </a>
            <a
              href="#"
              className="text-gray-700 dark:text-gray-300 hover:text-purple-600 dark:hover:text-purple-400 transition-all duration-200"
            >
              Blog
            </a>
            <a
              href="#"
              className="text-gray-700 dark:text-gray-300 hover:text-purple-600 dark:hover:text-purple-400 transition-all duration-200"
            >
              Contact
            </a>
          </div>

          {/* Newsletter Section */}
          <div>
            <h3 className="text-lg font-semibold">Subscribe to Newsletter</h3>
            <form className="mt-3 flex items-center">
              <input
                type="email"
                placeholder="Your email"
                className="w-full px-4 py-2 rounded-l-md bg-gray-200 dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none"
              />
              <button className="px-4 py-2 bg-purple-600 hover:bg-purple-500 rounded-r-md transition-all duration-300">
                Subscribe
              </button>
            </form>
          </div>
        </div>

        {/* Social Links */}
        <div className="mt-8 flex justify-center md:justify-between items-center">
          <div className="flex space-x-5">
            <a
              href="#"
              className="text-gray-600 dark:text-gray-400 hover:text-purple-600 dark:hover:text-purple-400 transition-all duration-300 text-lg"
            >
              <FaFacebookF />
            </a>
            <a
              href="#"
              className="text-gray-600 dark:text-gray-400 hover:text-purple-600 dark:hover:text-purple-400 transition-all duration-300 text-lg"
            >
              <FaTwitter />
            </a>
            <a
              href="#"
              className="text-gray-600 dark:text-gray-400 hover:text-purple-600 dark:hover:text-purple-400 transition-all duration-300 text-lg"
            >
              <FaLinkedinIn />
            </a>
            <a
              href="#"
              className="text-gray-600 dark:text-gray-400 hover:text-purple-600 dark:hover:text-purple-400 transition-all duration-300 text-lg"
            >
              <FaGithub />
            </a>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-gray-300 dark:border-gray-700 my-6"></div>

        {/* Copyright */}
        <div className="text-center text-gray-600 dark:text-gray-400 text-sm">
          © {new Date().getFullYear()} MasterCoding. All Rights Reserved.
        </div>
      </div>
    </footer>
  );
};

export default Footer;
