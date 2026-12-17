import { useEffect, useState } from 'react';
import ReportView from '../components/ReportView';
import { api } from '../utils/api';

// Home page of a doctor account
export default function PatientsPage() {
  const [patients, setPatients] = useState(null);
  const [selected, setSelected] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/doctor/patients')
      .then(setPatients)
      .catch((err) => setError(err.message));
  }, []);

  return (
    <>
      <section className="card">
        <h2>My patients</h2>
        {error && <p className="error" role="alert">{error}</p>}
        {patients?.length === 0 && (
          <p className="empty">
            No patients yet. Patients can add you from their &quot;My doctor&quot; page.
          </p>
        )}
        {patients?.length > 0 && (
          <table>
            <tbody>
              {patients.map((patient) => (
                <tr key={patient.id}>
                  <td>{patient.name}</td>
                  <td>{patient.email}</td>
                  <td className="row-actions">
                    <button className="link-button" onClick={() => setSelected(patient)}>
                      View reports
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      {selected && (
        <>
          <h2>Reports of {selected.name}</h2>
          <ReportView key={selected.id} basePath={`/doctor/patients/${selected.id}/reports`} />
        </>
      )}
    </>
  );
}
