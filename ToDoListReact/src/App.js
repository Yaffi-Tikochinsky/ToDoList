import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import TodoList from './TodoList.js';
import Login from './Login.js';
import Register from './Register.js';
import service from './service.js';

// Defines which page is shown for each URL
function App() {
  return (
    <Routes>
      <Route path="/" element={service.isLoggedIn() ? <TodoList /> : <Navigate to="/login" />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}

export default App;
