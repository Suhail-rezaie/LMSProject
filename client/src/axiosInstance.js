import axios from 'axios';

// Create axios instance with default configs
const axiosInstance = axios.create({
  baseURL: 'http://localhost:8000', // TODO: Use environment variable for production
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000, // Request timeout in milliseconds
});

// Request interceptor for adding auth token
axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token'); // Or wherever you store the token
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    // Do something with request error
    console.error('Request Error:', error); // Optional: Log request errors
    return Promise.reject(error);
  }
);

// Note: Removed the response interceptor for simplified error handling at component level

export default axiosInstance; 