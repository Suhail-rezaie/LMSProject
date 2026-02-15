import "./App.css";
import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import AdminDashboard from "./pages/AdminDashboard";
import AdminAuthPage from "./pages/AdminAuthPage";
import AdminSettingsPage from "./pages/AdminSettingsPage";
import AdminTutorialPage from "./pages/AdminTutorialPage";
import AdminExamplePage from "./pages/AdminExamplePage";
import CreateBlogPage from "./pages/CreateBlogPage";
import CreateQuiz from "./pages/CreateQuiz";
import ProtectedAdminRoute from "./components/ProtectedAdminRoute";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<AdminAuthPage />} />
        
        <Route path="/admin/dashboard" element={
          <ProtectedAdminRoute>
            <AdminDashboard />
          </ProtectedAdminRoute>
        } />
        
        <Route path="/admin/settings" element={
          <ProtectedAdminRoute>
            <AdminSettingsPage />
          </ProtectedAdminRoute>
        } />
        
        <Route path="/admin/tutorials" element={
          <ProtectedAdminRoute>
            <AdminTutorialPage />
          </ProtectedAdminRoute>
        } />
        
        <Route path="/admin/create-tutorial" element={
          <ProtectedAdminRoute>
            <AdminTutorialPage />
          </ProtectedAdminRoute>
        } />
        
        <Route path="/admin/examples" element={
          <ProtectedAdminRoute>
            <AdminExamplePage />
          </ProtectedAdminRoute>
        } />
        
        <Route path="/admin/create-example" element={
          <ProtectedAdminRoute>
            <AdminExamplePage />
          </ProtectedAdminRoute>
        } />
        
        <Route path="/admin/blog" element={
          <ProtectedAdminRoute>
            <CreateBlogPage />
          </ProtectedAdminRoute>
        } />
        
        <Route path="/admin/create-quiz" element={
          <ProtectedAdminRoute>
            <CreateQuiz />
          </ProtectedAdminRoute>
        } />
        
        <Route path="/admin/create-quiz/:id" element={
          <ProtectedAdminRoute>
            <CreateQuiz />
          </ProtectedAdminRoute>
        } />
        
        <Route path="/" element={<Navigate to="/admin/dashboard" replace />} />
        <Route path="*" element={<Navigate to="/admin/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
