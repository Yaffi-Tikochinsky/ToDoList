import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import TodoList from './TodoList.js';
import Login from './Login.js';
import Register from './Register.js';
import service from './service.js';

// Shows the page only if there is a token; otherwise sends the user to /login.
// The check runs every time this component renders (also right after login),
// unlike a check written inside App, which is evaluated only when App itself renders.
function PrivateRoute({ children }) {
  return service.isLoggedIn() ? children : <Navigate to="/login" />;
}

// Defines which page is shown for each URL
function App() {
  return (
    <Routes>
      <Route path="/" element={<PrivateRoute><TodoList /></PrivateRoute>} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}

export default App;
