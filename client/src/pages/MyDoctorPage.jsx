import { useEffect, useState } from 'react';
import { api } from '../utils/api';

export default function MyDoctorPage() {
  const [doctor, setDoctor] = useState(null);
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    api('/doctor/mine')
      .then(setDoctor)
      .catch((err) => setError(err.message));
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      setDoctor(await api('/doctor/mine', 'PUT', { email }));
      setEmail('');
      setError('');
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <form className="card" onSubmit={handleSubmit}>
      <h2>My doctor</h2>
      <p>{doctor ? `${doctor.name} (${doctor.email})` : 'No doctor added yet.'}</p>
      <p>Your doctor can view your reports.</p>
      <div className="form-row">
        <label>
          Doctor&apos;s email
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <button>{doctor ? 'Change doctor' : 'Add doctor'}</button>
      </div>
      {error && <p className="error">{error}</p>}
    </form>
  );
}
