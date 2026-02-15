// Configuration for React Quill text editor
import ImageUploader from "quill-image-uploader";
import ReactQuill from "react-quill";

// Register modules if they exist
if (ReactQuill && ReactQuill.Quill) {
  ReactQuill.Quill.register("modules/imageUploader", ImageUploader);
}

export const modules = {
  toolbar: [
    [{ 'header': [1, 2, 3, 4, 5, 6, false] }],
    [{ 'font': [] }],
    ['bold', 'italic', 'underline', 'strike'],
    [{ 'color': [] }, { 'background': [] }],
    [{ 'script': 'sub' }, { 'script': 'super' }],
    [{ 'list': 'ordered' }, { 'list': 'bullet' }],
    [{ 'indent': '-1' }, { 'indent': '+1' }],
    [{ 'direction': 'rtl' }],
    [{ 'align': [] }],
    ['link', 'image', 'video'],
    ['code-block', 'blockquote'],
    ['clean']
  ],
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
          body: formData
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
  }
};

export const formats = [
  'header', 'font', 'size',
  'bold', 'italic', 'underline', 'strike',
  'color', 'background',
  'script',
  'list', 'bullet', 'indent',
  'link', 'image', 'video',
  'code-block', 'blockquote',
  'clean', 'direction', 'align'
]; 