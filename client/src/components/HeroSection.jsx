import React from 'react';
import { Link } from 'react-router-dom';
import { FiBookOpen, FiFileText, FiArrowRight } from 'react-icons/fi';

export default function HeroSection() {
  return (
    <header className="relative overflow-hidden bg-gradient-to-br from-purple-700 via-blue-700 to-indigo-800 dark:from-purple-900 dark:via-blue-900 dark:to-indigo-950">
      {/* Background Animation */}
      <div className="absolute inset-0 z-0">
        <div className="absolute w-96 h-96 bg-purple-500 rounded-full opacity-20 animate-blob blur-3xl -top-48 -left-48"></div>
        <div className="absolute w-96 h-96 bg-blue-500 rounded-full opacity-20 animate-blob blur-3xl -top-48 -right-48 animation-delay-2000"></div>
        <div className="absolute w-96 h-96 bg-pink-500 rounded-full opacity-20 animate-blob blur-3xl -bottom-48 -left-48 animation-delay-4000"></div>
        <div className="absolute w-96 h-96 bg-indigo-500 rounded-full opacity-20 animate-blob blur-3xl -bottom-48 -right-48 animation-delay-6000"></div>
      </div>

      {/* Content Container */}
      <div className="container mx-auto px-6 py-20 md:py-28 relative z-10">
        <div className="flex flex-col md:flex-row items-center justify-between gap-12">
          {/* Left Column - Text Content */}
          <div className="w-full md:w-3/5 text-center md:text-left space-y-6">
            <div className="inline-block px-3 py-1 rounded-full bg-white/10 backdrop-blur-sm text-xs text-white font-medium mb-4 border border-white/20 animate-fade-in">
              The most comprehensive learning platform
            </div>
            
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold mb-4 text-white leading-tight animate-fade-in-up">
              Master <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 to-pink-400">Coding</span> and <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-300 to-teal-400">Data Science</span>
            </h1>
            
            <p className="text-xl text-gray-100 animate-fade-in-up animation-delay-200 max-w-xl">
              Advance your career with our interactive lessons, hands-on exercises, 
              and expert-led tutorials. Your journey to becoming a skilled developer starts here.
            </p>
            
            {/* Stats */}
            <div className="flex flex-wrap justify-center md:justify-start gap-8 pt-6 animate-fade-in-up animation-delay-400">
              <div className="text-center">
                <p className="text-3xl font-bold text-white">250+</p>
                <p className="text-sm text-gray-200">Lessons</p>
              </div>
              <div className="text-center">
                <p className="text-3xl font-bold text-white">50+</p>
                <p className="text-sm text-gray-200">Quizzes</p>
              </div>
              <div className="text-center">
                <p className="text-3xl font-bold text-white">100%</p>
                <p className="text-sm text-gray-200">Free</p>
              </div>
            </div>
            
            {/* Buttons */}
            <div className="flex flex-wrap justify-center md:justify-start gap-4 pt-6 animate-fade-in-up animation-delay-600">
              <Link 
                to="/tutorial" 
                className="flex items-center px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white font-semibold rounded-lg shadow-lg hover:from-purple-600 hover:to-pink-600 transition-all duration-300 transform hover:scale-105 hover:shadow-xl"
              >
                <FiBookOpen className="mr-2" /> Start Learning
              </Link>
              <Link 
                to="/blog" 
                className="flex items-center px-6 py-3 bg-white/10 backdrop-blur-sm border border-white/20 text-white font-semibold rounded-lg shadow-lg hover:bg-white/20 transition-all duration-300 transform hover:scale-105"
              >
                <FiFileText className="mr-2" /> Explore Blog
              </Link>
            </div>
          </div>
          
          {/* Right Column - Decorative Image/Card */}
          <div className="w-full md:w-2/5 relative animate-fade-in animation-delay-800">
            <div className="rounded-2xl overflow-hidden shadow-2xl bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-md border border-white/20 p-6 mx-auto max-w-md">
              <div className="flex justify-between items-center mb-4">
                <div className="flex space-x-2">
                  <div className="w-3 h-3 rounded-full bg-red-400"></div>
                  <div className="w-3 h-3 rounded-full bg-yellow-400"></div>
                  <div className="w-3 h-3 rounded-full bg-green-400"></div>
                </div>
                <div className="text-xs text-gray-200 font-mono">learn.js</div>
              </div>
              
              <div className="font-mono text-sm text-gray-100 space-y-2">
                <div className="flex">
                  <span className="text-pink-400 mr-2">const</span>
                  <span className="text-yellow-300 mr-2">skills</span>
                  <span className="text-white mr-2">=</span>
                  <span className="text-blue-300 mr-2">[];</span>
                </div>
                <div className="flex">
                  <span className="text-pink-400 mr-2">function</span>
                  <span className="text-green-300 mr-2">learnToCode</span>
                  <span className="text-white mr-2">()</span>
                  <span className="text-white mr-2">{`{`}</span>
                </div>
                <div className="flex pl-6">
                  <span className="text-yellow-300 mr-2">skills</span>
                  <span className="text-white mr-2">.</span>
                  <span className="text-blue-300 mr-2">push</span>
                  <span className="text-white mr-2">(</span>
                  <span className="text-green-300 mr-2">'Javascript'</span>
                  <span className="text-white mr-2">);</span>
                </div>
                <div className="flex pl-6">
                  <span className="text-yellow-300 mr-2">skills</span>
                  <span className="text-white mr-2">.</span>
                  <span className="text-blue-300 mr-2">push</span>
                  <span className="text-white mr-2">(</span>
                  <span className="text-green-300 mr-2">'Python'</span>
                  <span className="text-white mr-2">);</span>
                </div>
                <div className="flex pl-6">
                  <span className="text-pink-400 mr-2">return</span>
                  <span className="text-yellow-300 mr-2">skills</span>
                  <span className="text-white mr-2">;</span>
                </div>
                <div className="flex">
                  <span className="text-white mr-2">{`}`}</span>
                </div>
              </div>
              
              <Link to="/tutorial" className="mt-6 flex items-center justify-center w-full py-2 bg-purple-500/80 hover:bg-purple-600/80 text-white rounded-lg transition-colors text-sm font-medium">
                Start Coding Now <FiArrowRight className="ml-2" />
              </Link>
            </div>
          </div>
        </div>
      </div>
      
      {/* Wave Separator */}
      <div className="absolute bottom-0 left-0 right-0">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 120" className="fill-white dark:fill-gray-900">
          <path d="M0,96L48,85.3C96,75,192,53,288,48C384,43,480,53,576,58.7C672,64,768,64,864,58.7C960,53,1056,43,1152,42.7C1248,43,1344,53,1392,58.7L1440,64L1440,120L1392,120C1344,120,1248,120,1152,120C1056,120,960,120,864,120C768,120,672,120,576,120C480,120,384,120,288,120C192,120,96,120,48,120L0,120Z"></path>
        </svg>
      </div>
    </header>
  );
}
