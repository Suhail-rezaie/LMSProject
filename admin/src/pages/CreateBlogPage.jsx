import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import { modules, formats } from "../config/QuillConfig";
import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";
import axiosInstance from "../axiosInstance";

export default function CreateBlogPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [content, setContent] = useState("");
  const [error, setError] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [blogId, setBlogId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (location.state && location.state.blog) {
      const { blog } = location.state;
      setTitle(blog.title);
      setDescription(blog.description);
      setContent(blog.content);
      setIsEditing(true);
      setBlogId(blog._id);
    }
  }, [location.state]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const blogData = {
      title,
      description,
      content,
    };

    try {
      setLoading(true);
      setProgress(0);

      const progressInterval = setInterval(() => {
        setProgress((prev) => (prev < 90 ? prev + 10 : prev));
      }, 100);

      let response;
      if (isEditing) {
        response = await axiosInstance.put(`/api/blogs/${blogId}`, blogData);
      } else {
        response = await axiosInstance.post("/api/blogs", blogData);
      }

      clearInterval(progressInterval);
      setProgress(100);

      alert(`Blog ${isEditing ? "updated" : "posted"} successfully!`);
      console.log(
        `Blog ${isEditing ? "updated" : "created"}:`,
        response.data.blog
      );
      navigate("/admin/blog");
    } catch (error) {
      clearInterval(progressInterval);
      console.error(`Error ${isEditing ? "updating" : "posting"} blog:`, error);
      const errorMessage =
        error.response?.data?.message ||
        error.message ||
        `Failed to ${isEditing ? "update" : "post"} blog.`;
      setError(errorMessage);
    } finally {
      setLoading(false);
      setProgress(0);
    }
  };

  const handleDelete = async () => {
    try {
      setLoading(true);
      setProgress(0);

      const progressInterval = setInterval(() => {
        setProgress((prev) => (prev < 90 ? prev + 10 : prev));
      }, 100);

      await axiosInstance.delete(`/api/blogs/${blogId}`);

      clearInterval(progressInterval);
      setProgress(100);

      alert("Blog deleted successfully!");
      navigate("/admin/blog");
    } catch (error) {
      clearInterval(progressInterval);
      console.error("Error deleting blog:", error);
      const errorMessage =
        error.response?.data?.message ||
        error.message ||
        "Failed to delete blog.";
      setError(errorMessage);
    } finally {
      setLoading(false);
      setProgress(0);
    }
  };

  return (
    <div className="flex flex-col md:flex-row h-screen">
      {/* Progress Bar */}
      {loading && (
        <div className="fixed top-0 left-0 w-full z-50 bg-white dark:bg-gray-900 shadow-md">
          <div className="w-full bg-gray-300 dark:bg-gray-700 h-2.5">
            <div
              className="bg-purple-600 dark:bg-purple-400 h-2.5 rounded-full transition-all duration-100"
              style={{ width: `${progress}%` }}
            ></div>
          </div>
        </div>
      )}

      {/* Sidebar */}
      <Sidebar />

      {/* Main Content */}
      <div className="flex-1 p-6 overflow-auto">
        {/* Topbar */}
        <Topbar />

        <div className="p-6 bg-gray-100 dark:bg-gray-900 text-gray-900 dark:text-white py-12 shadow-lg transition-all duration-300">
          <h1 className="text-3xl font-bold mb-4">
            {isEditing ? "Edit Blog" : "Create New Blog"}
          </h1>
          {error && <div className="text-red-500 mb-4">{error}</div>}
          <form onSubmit={handleSubmit} className="grid gap-4">
            <input
              type="text"
              placeholder="Title"
              className="p-2 border rounded bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-300"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
            <textarea
              placeholder="Description"
              className="p-2 border rounded bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-300"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
            />
            <div className="quill-container">
              <ReactQuill
                theme="snow"
                value={content}
                onChange={setContent}
                modules={modules}
                formats={formats}
                className="bg-white dark:bg-gray-800 text-black dark:text-gray-300"
              />
              <div className="mt-8 flex justify-between">
                {isEditing ? (
                  <>
                    <button
                      type="button"
                      className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded transition-all duration-300"
                      onClick={handleDelete}
                    >
                      Delete Blog
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded transition-all duration-300"
                    >
                      Update Blog
                    </button>
                  </>
                ) : (
                  <button
                    type="submit"
                    className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded transition-all duration-300"
                  >
                    Publish Blog
                  </button>
                )}
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
