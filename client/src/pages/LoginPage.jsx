import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../utils/api';

export default function LoginPage({ onLogin }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      onLogin(await api('/auth/login', 'POST', { email, password }));
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <form className="card auth-form" onSubmit={handleSubmit}>
      <h1>Sweety</h1>
      <label>
        Email
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
      </label>
      <label>
        Password
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
      </label>
      {error && <p className="error">{error}</p>}
      <button>Log in</button>
      <p>New here? <Link to="/register">Create an account</Link></p>
    </form>
  );
}
