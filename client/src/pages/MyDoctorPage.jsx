import { useEffect, useState } from 'react';
import { api } from '../utils/api';

export default function MyDoctorPage() {
  const [doctor, setDoctor] = useState(null);
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    api('/my-doctor')
      .then((data) => setDoctor(data.doctor))
      .catch((err) => setError(err.message));
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    try {
      const data = await api('/my-doctor', 'PUT', { email });
      setDoctor(data.doctor);
      setEmail('');
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleRemove() {
    try {
      await api('/my-doctor', 'DELETE');
      setDoctor(null);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <section className="card">
      <h2>My doctor</h2>
      <p className="muted">Your doctor can view your reports, but cannot change your readings.</p>

      {doctor ? (
        <p>
          {doctor.name} ({doctor.email}){' '}
          <button className="link-button danger" onClick={handleRemove}>
            Remove
          </button>
        </p>
      ) : (
        <form onSubmit={handleSubmit} noValidate>
          <div className="form-row">
            <div>
              <label htmlFor="doctor-email">Doctor&apos;s email</label>
              <input
                id="doctor-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="form-actions">
              <button type="submit">Add doctor</button>
            </div>
          </div>
        </form>
      )}
      {error && <p className="error" role="alert">{error}</p>}
    </section>
  );
}
