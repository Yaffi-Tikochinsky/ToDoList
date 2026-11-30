import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import service from './service.js';

function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    try {
      await service.login(username, password);
      navigate('/');
    } catch {
      // axios throws on 401 (wrong username or password), so we show a message here
      setError("Wrong username or password");
    }
  }

  return (
    <section className="todoapp">
      <header className="header">
        <h1>login</h1>
      </header>
      <form className="auth-form" onSubmit={handleSubmit}>
        <label className="field">
          <span>Username</span>
          <input className="field-input" autoComplete="username" value={username}
            onChange={(e) => setUsername(e.target.value)} />
        </label>
        <label className="field">
          <span>Password</span>
          <input className="field-input" type="password" autoComplete="current-password" value={password}
            onChange={(e) => setPassword(e.target.value)} />
        </label>
        <button type="submit" className="auth-btn">Login</button>
        {error && <p className="auth-error" role="alert">{error}</p>}
        <p className="auth-link">No account yet? <Link to="/register">Register</Link></p>
      </form>
    </section>
  );
}

export default Login;
