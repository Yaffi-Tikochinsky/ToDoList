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
        <input className="new-todo" placeholder="Username" value={username}
          onChange={(e) => setUsername(e.target.value)} />
        <input className="new-todo" type="password" placeholder="Password" value={password}
          onChange={(e) => setPassword(e.target.value)} />
        <button type="submit" className="auth-btn">Login</button>
        {error && <p className="auth-error">{error}</p>}
        <p className="auth-link">No account yet? <Link to="/register">Register</Link></p>
      </form>
    </section>
  );
}

export default Login;
