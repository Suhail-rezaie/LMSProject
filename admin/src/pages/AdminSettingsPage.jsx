import { useState } from "react";
// import axios from "axios"; // Removed
import axiosInstance from "../axiosInstance"; // Added

const AdminSettingsPage = () => {
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState(null);
  const [uploadError, setUploadError] = useState(null);
  const [uploadLoading, setUploadLoading] = useState(false);

  // Handle input change
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(false);

    try {
      const url = "/api/auth/signup";
      const response = await axiosInstance.post(url, formData);

      setSuccess(true);
      alert("Admin account created successfully!");
      setFormData({ email: "", password: "" }); // Reset form
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const handleUpload = async (event, endpoint) => {
    const file = event.target.files[0];
    if (!file) return;

    const uploadFormData = new FormData();
    uploadFormData.append('file', file);

    const url = `/api/settings/${endpoint}`;
    
    setUploadLoading(true);
    setUploadError(null);
    setUploadSuccess(null);

    try {
      const response = await axiosInstance.post(url, uploadFormData, {
         headers: {
             'Content-Type': 'multipart/form-data',
         }
      });
      setUploadSuccess(`${endpoint} uploaded successfully: ${response.data.filePath}`);
    } catch (err) {
      setUploadError(`Failed to upload ${endpoint}. ${err.response?.data?.message || err.message}`);
    } finally {
      setUploadLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100">
      <div className="bg-white p-8 rounded-lg shadow-md w-96">
        <h2 className="text-2xl font-bold mb-6 text-center">
          Create Admin Account
        </h2>

        {error && <p className="text-red-500 mb-4">{error}</p>}
        {success && (
          <p className="text-green-500 mb-4">
            Admin account created successfully!
          </p>
        )}

        <form onSubmit={handleSubmit}>
          {/* Email */}
          <input
            type="email"
            name="email"
            placeholder="Admin Email"
            value={formData.email}
            onChange={handleChange}
            className="w-full p-2 border rounded mb-3"
            required
          />

          {/* Password */}
          <input
            type="password"
            name="password"
            placeholder="Password"
            value={formData.password}
            onChange={handleChange}
            className="w-full p-2 border rounded mb-3"
            required
          />

          {/* Submit Button */}
          <button
            type="submit"
            className="w-full bg-blue-500 text-white py-2 rounded hover:bg-blue-600"
            disabled={loading}
          >
            {loading ? "Processing..." : "Create Admin"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AdminSettingsPage;
