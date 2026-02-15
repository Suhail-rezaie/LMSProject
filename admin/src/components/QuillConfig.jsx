import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import ImageUploader from "quill-image-uploader";
import hljs from "highlight.js";
import "highlight.js/styles/monokai-sublime.css";

// Register Image Uploader
ReactQuill.Quill.register("modules/imageUploader", ImageUploader);

const modules = {
  syntax: {
    highlight: (text) => {
      try {
        return hljs.highlightAuto(text).value; // Ensure this returns valid highlighted text
      } catch (error) {
        console.error("Highlighting error:", error);
        return text;
      }
    },
  },
  imageUploader: {
    upload: (file) => {
      return new Promise((resolve, reject) => {
        // Check file size before uploading
        const maxSizeInMB = 5;
        const fileSizeInMB = file.size / 1024 / 1024;
        if (fileSizeInMB > maxSizeInMB) {
          reject(`File size too large. Maximum size is ${maxSizeInMB}MB.`);
          return;
        }

        const formData = new FormData();
        formData.append("image", file);

        fetch("http://localhost:8000/upload-image", {
          method: "POST",
          body: formData,
          // Don't set Content-Type header - let the browser set it with the boundary
        })
          .then((response) => {
            if (!response.ok) {
              throw new Error(`HTTP error! Status: ${response.status}`);
            }
            return response.json();
          })
          .then((result) => {
            if (result.imageUrl) {
              console.log("Image uploaded successfully:", result.imageUrl);
              resolve(result.imageUrl);
            } else {
              console.error("Invalid response format:", result);
              reject("Invalid response format");
            }
          })
          .catch((error) => {
            console.error("Error uploading image:", error);
            reject("Upload failed: " + error.message);
          });
      });
    },
  },
  toolbar: [
    [{ font: [] }],
    [{ size: ["small", false, "large", "huge"] }],
    [{ header: [1, 2, 3, 4, 5, 6, false] }],
    ["bold", "italic", "underline", "strike", "blockquote"],
    [{ color: [] }, { background: [] }],
    [{ script: "sub" }, { script: "super" }],
    [
      { list: "ordered" },
      { list: "bullet" },
      { indent: "-1" },
      { indent: "+1" },
    ],
    [{ align: [] }],
    ["link", "image", "video"],
    ["code-block"],
    ["clean"],
    ["table"],
  ],
};

const formats = [
  "font",
  "size",
  "header",
  "bold",
  "italic",
  "underline",
  "strike",
  "blockquote",
  "color",
  "background",
  "script",
  "list",
  "bullet",
  "indent",
  "align",
  "link",
  "image",
  "video",
  "code-block",
  "table",
];

export { modules, formats };
