import { useEffect, useState } from 'react';
import ReportView from '../components/ReportView';
import { api } from '../utils/api';

export default function PatientsPage() {
  const [patients, setPatients] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/doctor/patients')
      .then(setPatients)
      .catch((err) => setError(err.message));
  }, []);

  return (
    <>
      <div className="card">
        <h2>My patients</h2>
        {error && <p className="error">{error}</p>}
        {patients.length === 0 && !error && <p>No patients have added you yet.</p>}
        <table>
          <tbody>
            {patients.map((patient) => (
              <tr key={patient.id}>
                <td>{patient.name}</td>
                <td>{patient.email}</td>
                <td>
                  <button className="link" onClick={() => setSelectedId(patient.id)}>
                    View reports
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {selectedId && <ReportView basePath={`/doctor/patients/${selectedId}/reports`} />}
    </>
  );
}
