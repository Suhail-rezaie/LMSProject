import React from "react";
import { Navigate } from "react-router-dom";

const ProtectedAdminRoute = ({ children }) => {
  const token = localStorage.getItem("admin_token"); // Fixed token name to match AdminAuthPage

  return token ? children : <Navigate to="/login" />;
};

export default ProtectedAdminRoute;
