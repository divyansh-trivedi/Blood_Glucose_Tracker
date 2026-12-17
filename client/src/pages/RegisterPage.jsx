import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../utils/api';

export default function RegisterPage({ onLogin }) {
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'patient' });
  const [error, setError] = useState('');

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      onLogin(await api('/auth/register', 'POST', form));
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <form className="card auth-form" onSubmit={handleSubmit}>
      <h1>Create account</h1>
      <label>
        Name
        <input name="name" value={form.name} onChange={handleChange} />
      </label>
      <label>
        Email
        <input name="email" type="email" value={form.email} onChange={handleChange} />
      </label>
      <label>
        Password
        <input name="password" type="password" value={form.password} onChange={handleChange} />
      </label>
      <label>
        I am a
        <select name="role" value={form.role} onChange={handleChange}>
          <option value="patient">Patient</option>
          <option value="doctor">Doctor</option>
        </select>
      </label>
      {error && <p className="error">{error}</p>}
      <button>Sign up</button>
      <p>Already have an account? <Link to="/login">Log in</Link></p>
    </form>
  );
}
