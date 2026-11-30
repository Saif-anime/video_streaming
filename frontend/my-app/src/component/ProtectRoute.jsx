import React from "react";
import { useSelector } from "react-redux";
import { Navigate } from "react-router";

const ProtectRoute = ({ children }) => {
  const { user, checking } = useSelector((state) => state.auth);

  if (checking) return <main className="content-page"><div className="empty-state"><span className="loading-spinner" /><p>Checking your account…</p></div></main>;

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

export default ProtectRoute;
