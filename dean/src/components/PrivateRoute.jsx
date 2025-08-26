import React, { useContext } from "react";
import { Navigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

const PrivateRoute = ({ children, role }) => {
  const { user } = useContext(AuthContext);

  if (!user) {
    // not logged in
    return <Navigate to="/" replace />;
  }

  if (role && user.role !== role) {
    // wrong role (student trying to access admin pages or vice versa)
    return <Navigate to="/" replace />;
  }

  return children;
};

export default PrivateRoute;
