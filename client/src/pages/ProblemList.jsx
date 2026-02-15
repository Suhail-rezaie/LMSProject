import React, { useState, useEffect } from "react";
import axiosInstance from "../axiosInstance"; // Added

const ProblemList = ({ tutorialId }) => {
  const [problems, setProblems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchProblems = async () => {
      try {
        setLoading(true);
        // If you have a specific endpoint for fetching problems by tutorial ID
        // const data = await problemService.getProblemsByTutorial(tutorialId);
        
        // Or if you need to fetch all problems
        // const data = await problemService.getAllProblems(); // Removed
        const response = await axiosInstance.get('/api/problems'); // Added
        const data = response.data; // Added

        // Filter by tutorialId if needed
        const filteredProblems = tutorialId 
          ? data.filter(problem => problem.tutorialId === tutorialId)
          : data;
          
        setProblems(filteredProblems);
        setLoading(false);
      } catch (error) {
        console.error("Error fetching problems:", error);
        setError("Failed to load problems. Please try again later.");
        setLoading(false);
      }
    };

    fetchProblems();
  }, [tutorialId]);

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto p-4 bg-white dark:bg-gray-800 shadow-md rounded-lg">
        <p className="text-gray-700 dark:text-gray-300">Loading problems...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-2xl mx-auto p-4 bg-white dark:bg-gray-800 shadow-md rounded-lg">
        <p className="text-red-600">{error}</p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto p-4 bg-white dark:bg-gray-800 shadow-md rounded-lg">
      <h2 className="text-2xl font-bold mb-4 text-gray-900 dark:text-white">
        Problems
      </h2>
      {problems.length === 0 ? (
        <p className="text-gray-700 dark:text-gray-300">No problems found.</p>
      ) : (
        problems.map((problem) => (
          <div key={problem._id} className="mb-4">
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
              {problem.title}
            </h3>
            <p className="text-gray-700 dark:text-gray-300">
              {problem.description}
            </p>
            <pre className="bg-gray-100 dark:bg-gray-900 p-4 rounded-md mt-2">
              <code className="language-javascript">{problem.code}</code>
            </pre>
            <p className="text-gray-700 dark:text-gray-300 mt-2">
              Language: {problem.language}
            </p>
          </div>
        ))
      )}
    </div>
  );
};

export default ProblemList;
