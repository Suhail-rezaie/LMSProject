import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axiosInstance from "../axiosInstance";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import { modules, formats } from "../config/QuillConfig";
import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";
import * as XLSX from 'xlsx';

export default function AdminTutorialPage() {
  const location = useLocation();
  const navigate = useNavigate();

  const [tutorial, setTutorial] = useState({
    title: "",
    subtitles: [{ name: "", topics: [{ name: "", content: "" }] }],
  });
  const [selectedTutorialId, setSelectedTutorialId] = useState(null);
  const [isCreating, setIsCreating] = useState(true);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [importError, setImportError] = useState("");

  useEffect(() => {
    if (location.state && location.state.tutorial) {
      const { tutorial } = location.state;
      setTutorial(tutorial);
      setSelectedTutorialId(tutorial._id);
      setIsCreating(false);
    }
  }, [location.state]);

  const handleChange = (e, subIndex, topicIndex, field) => {
    const newTutorial = { ...tutorial };
    if (field === "title") newTutorial.title = e.target.value;
    else if (field === "subtitle")
      newTutorial.subtitles[subIndex].name = e.target.value;
    else
      newTutorial.subtitles[subIndex].topics[topicIndex][field] =
        e.target.value;
    setTutorial(newTutorial);
  };

  // This ensures ReactQuill properly preserves the image URLs
  const sanitizeContent = (content) => {
    if (!content) return '';
    // Ensure image URLs are properly preserved in the content
    return content;
  };
  
  const handleContentChange = (value, subIndex, topicIndex) => {
    const newTutorial = { ...tutorial };
    newTutorial.subtitles[subIndex].topics[topicIndex].content = sanitizeContent(value);
    setTutorial(newTutorial);
  };

  const addSubtitle = () => {
    setTutorial({
      ...tutorial,
      subtitles: [
        ...tutorial.subtitles,
        { name: "", topics: [{ name: "", content: "" }] },
      ],
    });
  };

  const addTopic = (subIndex) => {
    const newTutorial = { ...tutorial };
    newTutorial.subtitles[subIndex].topics.push({ name: "", content: "" });
    setTutorial(newTutorial);
  };

  const removeSubtitle = (subIndex) => {
    const newTutorial = { ...tutorial };
    newTutorial.subtitles.splice(subIndex, 1);
    setTutorial(newTutorial);
  };

  const removeTopic = (subIndex, topicIndex) => {
    const newTutorial = { ...tutorial };
    newTutorial.subtitles[subIndex].topics.splice(topicIndex, 1);
    setTutorial(newTutorial);
  };

  const resetForm = () => {
    setTutorial({
      title: "",
      subtitles: [{ name: "", topics: [{ name: "", content: "" }] }],
    });
    setSelectedTutorialId(null);
    setIsCreating(true);
  };

  const saveTutorial = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      setProgress(0);

      const progressInterval = setInterval(() => {
        setProgress((prev) => (prev < 90 ? prev + 10 : prev));
      }, 100);

      // Sanitize content before saving
      const sanitizedTutorial = {
        ...tutorial,
        subtitles: tutorial.subtitles.map(subtitle => ({
          ...subtitle,
          topics: subtitle.topics.map(topic => ({
            ...topic,
            content: sanitizeContent(topic.content)
          }))
        }))
      };

      let response;
      if (isCreating) {
        response = await axiosInstance.post("/api/tutorials", sanitizedTutorial);
        resetForm();
        alert("Tutorial published successfully!");
      } else {
        response = await axiosInstance.put(`/api/tutorials/${selectedTutorialId}`, sanitizedTutorial);
        alert("Tutorial updated successfully!");
      }

      clearInterval(progressInterval);
      setProgress(100);
    } catch (error) {
      console.error("Error saving tutorial:", error);
      setError(
        "Failed to save tutorial. Please check the console for details."
      );
    } finally {
      setLoading(false);
      setProgress(0);
    }
  };

  const deleteTutorial = async () => {
    try {
      setLoading(true);
      setProgress(0);

      const progressInterval = setInterval(() => {
        setProgress((prev) => (prev < 90 ? prev + 10 : prev));
      }, 100);

      await axiosInstance.delete(`/api/tutorials/${selectedTutorialId}`);

      clearInterval(progressInterval);
      setProgress(100);
      alert("Tutorial deleted successfully!");
      resetForm();
    } catch (error) {
      console.error("Error deleting tutorial:", error);
      setError(
        "Failed to delete tutorial. Please check the console for details."
      );
    } finally {
      setLoading(false);
      setProgress(0);
    }
  };

  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const data = new Uint8Array(e.target.result);
      const workbook = XLSX.read(data, { type: 'array' });
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];
      const json = XLSX.utils.sheet_to_json(worksheet);

      try {
        const importedTutorial = json.reduce((acc, row) => {
          const subtitleName = row.Subtitle || "Imported Subtitle";
          const existingSubtitle = acc.find(s => s.name === subtitleName);
          
          const topic = {
            name: row.Topic || "",
            content: row.Content || ""
          };

          if (existingSubtitle) {
            existingSubtitle.topics.push(topic);
          } else {
            acc.push({
              name: subtitleName,
              topics: [topic]
            });
          }
          return acc;
        }, []);

        setTutorial({
          ...tutorial,
          subtitles: importedTutorial
        });
        setImportError("");
      } catch (error) {
        console.error("Error parsing Excel file:", error);
        setImportError("Invalid file format. Please check the Excel file structure.");
      }
    };
    reader.readAsArrayBuffer(file);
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
      <Sidebar resetForm={resetForm} />

      {/* Main Content */}
      <div className="flex-1 p-6 overflow-auto">
        {/* Topbar */}
        <Topbar />

        <div className="p-6 bg-gray-100 dark:bg-gray-900 text-gray-900 dark:text-white py-12 shadow-lg transition-all duration-300">
          <h1 className="text-3xl font-bold mb-4">
            {isCreating ? "Create New Tutorial" : "Edit Tutorial"}
          </h1>
          {error && <div className="text-red-500 mb-4">{error}</div>}
          
          <div className="mb-6">
            <label className="block text-gray-700 dark:text-gray-300 font-bold mb-2">
              Import from Excel:
            </label>
            <div className="flex items-center">
              <input
                type="file"
                accept=".xlsx, .xls"
                onChange={handleFileUpload}
                className="mr-2"
              />
              <span className="text-sm text-gray-600 dark:text-gray-400">
                (Format: Subtitle, Topic, Content)
              </span>
            </div>
            {importError && <div className="text-red-500 mt-2">{importError}</div>}
          </div>

          <form onSubmit={saveTutorial} className="grid gap-4">
            <input
              type="text"
              placeholder="Title"
              className="p-2 border rounded bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-300"
              value={tutorial.title}
              onChange={(e) => handleChange(e, null, null, "title")}
              required
            />
            {tutorial.subtitles.map((subtitle, subIndex) => (
              <div
                key={subIndex}
                className="mt-4 border p-4 rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-300"
              >
                <div className="flex justify-between">
                  <input
                    type="text"
                    className="mt-2 p-2 border rounded w-full bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-300"
                    placeholder="Subtitle"
                    value={subtitle.name}
                    onChange={(e) =>
                      handleChange(e, subIndex, null, "subtitle")
                    }
                  />
                  <button
                    type="button"
                    className="text-red-500 ml-2"
                    onClick={() => removeSubtitle(subIndex)}
                  >
                    Remove Subtitle
                  </button>
                </div>
                {subtitle.topics.map((topic, topicIndex) => (
                  <div
                    key={topicIndex}
                    className="mt-2 p-2 border-l pl-4 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-300"
                  >
                    <div className="flex justify-between">
                      <input
                        type="text"
                        className="mt-2 p-2 border rounded w-full bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-300"
                        placeholder="Topic Name"
                        value={topic.name}
                        onChange={(e) =>
                          handleChange(e, subIndex, topicIndex, "name")
                        }
                      />
                      <button
                        type="button"
                        className="text-red-500 ml-2"
                        onClick={() => removeTopic(subIndex, topicIndex)}
                      >
                        Remove Topic
                      </button>
                    </div>
                    <ReactQuill
                      theme="snow"
                      value={topic.content}
                      onChange={(value) =>
                        handleContentChange(value, subIndex, topicIndex)
                      }
                      modules={modules}
                      formats={formats}
                      className="bg-white dark:bg-gray-800 text-black dark:text-gray-300 mt-4"
                    />
                  </div>
                ))}
                <button
                  type="button"
                  className="mt-2 bg-blue-500 text-white p-2 rounded"
                  onClick={() => addTopic(subIndex)}
                >
                  + Add Topic
                </button>
              </div>
            ))}
            <button
              type="button"
              className="mt-4 bg-green-500 text-white p-2 rounded"
              onClick={addSubtitle}
            >
              + Add Subtitle
            </button>
            <div className="mt-4 flex justify-between">
              {!isCreating && (
                <button
                  type="button"
                  className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded transition-all duration-300"
                  onClick={deleteTutorial}
                >
                  Delete Tutorial
                </button>
              )}
              <div className="flex justify-end items-end w-full">
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded transition-all duration-300 ml-auto"
                >
                  {isCreating ? "Publish Tutorial" : "Update Tutorial"}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
