// ProtectedRoute.jsx
import React from "react";
import { Navigate } from "react-router-dom";

export default function ProtectedRoute({ children, role }) {
  const isAuth = localStorage.getItem("auth") === "true";
  const userRole = localStorage.getItem("role");

  const allowedRoles = role.split(","); // convert "admin,student" to ["admin","student"]

  if (!isAuth || !allowedRoles.includes(userRole)) {
    return <Navigate to="/" />;
  }

  return children;
}
