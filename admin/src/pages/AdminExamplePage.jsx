import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axiosInstance from "../axiosInstance";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import { modules, formats } from "../config/QuillConfig";
import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";
import * as XLSX from 'xlsx';

export default function AdminExamplePage() {
  const location = useLocation();
  const navigate = useNavigate();

  const [example, setExample] = useState({
    language: "",
    sections: [{ name: "", examples: [{ name: "", content: "" }] }],
  });
  const [selectedExampleId, setSelectedExampleId] = useState(null);
  const [isCreating, setIsCreating] = useState(true);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [importError, setImportError] = useState("");

  useEffect(() => {
    if (location.state && location.state.example) {
      const { example } = location.state;
      setExample(example);
      setSelectedExampleId(example._id);
      setIsCreating(false);
    }
  }, [location.state]);

  const handleChange = (e, sectionIndex, exampleIndex, field) => {
    const newExample = { ...example };
    if (field === "language") newExample.language = e.target.value;
    else if (field === "section")
      newExample.sections[sectionIndex].name = e.target.value;
    else
      newExample.sections[sectionIndex].examples[exampleIndex][field] =
        e.target.value;
    setExample(newExample);
  };

  const handleContentChange = (value, sectionIndex, exampleIndex) => {
    const newExample = { ...example };
    newExample.sections[sectionIndex].examples[exampleIndex].content = value;
    setExample(newExample);
  };

  const addSection = () => {
    setExample({
      ...example,
      sections: [
        ...example.sections,
        { name: "", examples: [{ name: "", content: "" }] },
      ],
    });
  };

  const addExample = (sectionIndex) => {
    const newExample = { ...example };
    newExample.sections[sectionIndex].examples.push({ name: "", content: "" });
    setExample(newExample);
  };

  const removeSection = (sectionIndex) => {
    const newExample = { ...example };
    newExample.sections.splice(sectionIndex, 1);
    setExample(newExample);
  };

  const removeExample = (sectionIndex, exampleIndex) => {
    const newExample = { ...example };
    newExample.sections[sectionIndex].examples.splice(exampleIndex, 1);
    setExample(newExample);
  };

  const resetForm = () => {
    setExample({
      language: "",
      sections: [{ name: "", examples: [{ name: "", content: "" }] }],
    });
    setSelectedExampleId(null);
    setIsCreating(true);
  };

  const saveExample = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      setProgress(0);

      const progressInterval = setInterval(() => {
        setProgress((prev) => (prev < 90 ? prev + 10 : prev));
      }, 100);

      console.log("Example data being sent:", JSON.stringify(example, null, 2));

      let response;
      if (isCreating) {
        response = await axiosInstance.post("/api/examples", example);
        resetForm();
        alert("Example published successfully!");
      } else {
        response = await axiosInstance.put(`/api/examples/${selectedExampleId}`, example);
        alert("Example updated successfully!");
      }

      clearInterval(progressInterval);
      setProgress(100);
    } catch (error) {
      console.error("Error saving example:", error);
      if (error.response) {
        console.error("Server responded with:", error.response.data);
      }
      setError("Failed to save example. Please check the console for details.");
    } finally {
      setLoading(false);
      setProgress(0);
    }
  };

  const deleteExample = async () => {
    try {
      setLoading(true);
      setProgress(0);

      const progressInterval = setInterval(() => {
        setProgress((prev) => (prev < 90 ? prev + 10 : prev));
      }, 100);

      await axiosInstance.delete(`/api/examples/${selectedExampleId}`);

      clearInterval(progressInterval);
      setProgress(100);
      alert("Example deleted successfully!");
      resetForm();
    } catch (error) {
      console.error("Error deleting example:", error);
      setError(
        "Failed to delete example. Please check the console for details."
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
        const importedExamples = json.reduce((acc, row) => {
          const sectionName = row.Section || "Imported Section";
          const existingSection = acc.find(s => s.name === sectionName);
          
          const example = {
            name: row.ExampleName || "",
            content: row.Content || ""
          };

          if (existingSection) {
            existingSection.examples.push(example);
          } else {
            acc.push({
              name: sectionName,
              examples: [example]
            });
          }
          return acc;
        }, []);

        setExample({
          ...example,
          sections: importedExamples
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
            {isCreating ? "Create New Example" : "Edit Example"}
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
                (Format: Section, ExampleName, Content)
              </span>
            </div>
            {importError && <div className="text-red-500 mt-2">{importError}</div>}
          </div>

          <form onSubmit={saveExample} className="grid gap-4">
            <input
              type="text"
              placeholder="Language"
              className="p-2 border rounded bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-300"
              value={example.language}
              onChange={(e) => handleChange(e, null, null, "language")}
              required
            />
            {example.sections.map((section, sectionIndex) => (
              <div
                key={sectionIndex}
                className="mt-4 border p-4 rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-300"
              >
                <div className="flex justify-between">
                  <input
                    type="text"
                    className="mt-2 p-2 border rounded w-full bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-300"
                    placeholder="Section Name"
                    value={section.name}
                    onChange={(e) =>
                      handleChange(e, sectionIndex, null, "section")
                    }
                  />
                  <button
                    type="button"
                    className="text-red-500 ml-2"
                    onClick={() => removeSection(sectionIndex)}
                  >
                    Remove Section
                  </button>
                </div>
                {section.examples.map((example, exampleIndex) => (
                  <div
                    key={exampleIndex}
                    className="mt-2 p-2 border-l pl-4 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-300"
                  >
                    <div className="flex justify-between">
                      <input
                        type="text"
                        className="mt-2 p-2 border rounded w-full bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-300"
                        placeholder="Example Name"
                        value={example.name}
                        onChange={(e) =>
                          handleChange(e, sectionIndex, exampleIndex, "name")
                        }
                      />
                      <button
                        type="button"
                        className="text-red-500 ml-2"
                        onClick={() =>
                          removeExample(sectionIndex, exampleIndex)
                        }
                      >
                        Remove Example
                      </button>
                    </div>
                    <ReactQuill
                      theme="snow"
                      value={example.content}
                      onChange={(value) =>
                        handleContentChange(value, sectionIndex, exampleIndex)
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
                  onClick={() => addExample(sectionIndex)}
                >
                  + Add Example
                </button>
              </div>
            ))}
            <button
              type="button"
              className="mt-4 bg-green-500 text-white p-2 rounded"
              onClick={addSection}
            >
              + Add Section
            </button>
            <div className="mt-4 flex justify-between">
              {!isCreating && (
                <button
                  type="button"
                  className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded transition-all duration-300"
                  onClick={deleteExample}
                >
                  Delete Example
                </button>
              )}
              <div className="flex justify-end items-end w-full">
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded transition-all duration-300 ml-auto"
                >
                  {isCreating ? "Publish Example" : "Update Example"}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
