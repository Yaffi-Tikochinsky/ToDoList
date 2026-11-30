import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import service from './service.js';

function Register() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    try {
      // After a successful register the server returns a token, so the user is logged in right away
      await service.register(username, password);
      navigate('/');
    } catch {
      setError("Registration failed (maybe the username is taken)");
    }
  }

  return (
    <section className="todoapp">
      <header className="header">
        <h1>register</h1>
      </header>
      <form className="auth-form" onSubmit={handleSubmit}>
        <label className="field">
          <span>Username</span>
          <input className="field-input" autoComplete="username" value={username}
            onChange={(e) => setUsername(e.target.value)} />
        </label>
        <label className="field">
          <span>Password</span>
          <input className="field-input" type="password" autoComplete="new-password" value={password}
            onChange={(e) => setPassword(e.target.value)} />
        </label>
        <button type="submit" className="auth-btn">Register</button>
        {error && <p className="auth-error" role="alert">{error}</p>}
        <p className="auth-link">Already registered? <Link to="/login">Login</Link></p>
      </form>
    </section>
  );
}

export default Register;
