import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, Link, useNavigate } from 'react-router-dom';
import Dashboard from './pages/Dashboard.jsx';
import Analytics from './pages/Analytics.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';

function isAuthenticated() {
  return !!localStorage.getItem('token');
}

function PrivateRoute({ children }) {
  return isAuthenticated() ? children : <Navigate to="/login" replace />;
}

function Nav() {
  const navigate = useNavigate();
  const authed = isAuthenticated();

  const logout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  if (!authed) return null;

  return (
    <nav>
      <strong>Job Tracker</strong>
      <Link to="/">Dashboard</Link>
      <Link to="/analytics">Analytics</Link>
      <button style={{ marginLeft: 'auto' }} onClick={logout}>Logout</button>
    </nav>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Nav />
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route
          path="/"
          element={
            <PrivateRoute>
              <Dashboard />
            </PrivateRoute>
          }
        />
        <Route
          path="/analytics"
          element={
            <PrivateRoute>
              <Analytics />
            </PrivateRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}
