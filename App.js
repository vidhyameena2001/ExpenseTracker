// App.js
import React from "react";
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from "react-router-dom";

import Login from "./components/Login";
import Register from "./components/Register";
import Dashboard from "./components/Dashboard";  // ← Make sure this file exists!

// Navigation Component (with active highlighting)
function Navigation() {
  const location = useLocation();

  const isActive = (path) => location.pathname === path;

  const styles = {
    nav: {
      maxWidth: "420px",
      margin: "40px auto 20px",
      display: "flex",
      backgroundColor: "#f1f3f5",
      borderRadius: "16px",
      overflow: "hidden",
      boxShadow: "0 8px 25px rgba(0,0,0,0.12)",
      padding: "8px",
    },
    link: (active) => ({
      flex: 1,
      padding: "16px",
      textAlign: "center",
      fontSize: "18px",
      fontWeight: active ? "700" : "600",
      color: active ? "white" : "#495057",
      background: active 
        ? "linear-gradient(135deg, #667eea 0%, #764ba2 100%)" 
        : "transparent",
      borderRadius: "12px",
      textDecoration: "none",
      transition: "all 0.3s",
    }),
  };

  return (
    <div></div>
  );
}

function App() {
  return (
    <Router>
      <div style={{ minHeight: "100dvh", background: "linear-gradient(120deg, #a1c4fd 0%, #c2e9fb 100%)" }}>
        {/* Only show nav on login/register pages */}
        {["/login", "/register"].includes(window.location.pathname) && <Navigation />}

        <Routes>
          <Route path="/" element={<Login />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="*" element={<Login />} /> {/* fallback */}
        
        </Routes>
      </div>
    </Router>
  );
}

export default App;