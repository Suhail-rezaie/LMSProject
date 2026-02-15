import React, { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";
import { ThemeProvider } from "./context/ThemeContext";

// Check for user's preferred theme or stored preference
const darkModePreference = 
  localStorage.getItem("darkMode") === "true" || 
  (localStorage.getItem("darkMode") === null && 
    window.matchMedia("(prefers-color-scheme: dark)").matches);

// Apply initial theme class to document
if (darkModePreference) {
  document.documentElement.classList.add("dark");
} else {
  document.documentElement.classList.remove("dark");
}

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <ThemeProvider initialTheme={darkModePreference ? "dark" : "light"}>
      <App />
    </ThemeProvider>
  </StrictMode>
);
