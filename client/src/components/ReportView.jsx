import { useEffect, useState } from 'react';
import ReadingsChart from './ReadingsChart';
import { api } from '../utils/api';
import { SLOTS, formatDate, getToday } from '../utils/helpers';

// basePath is "/reports" for a patient, or "/doctor/patients/:id/reports" for a doctor
export default function ReportView({ basePath }) {
  const [type, setType] = useState('daily');
  const [date, setDate] = useState(getToday());
  const [report, setReport] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    setReport(null);
    setError('');
    api(`${basePath}/${type}?date=${date}`)
      .then(setReport)
      .catch((err) => setError(err.message));
  }, [basePath, type, date]);

  return (
    <div className="card">
      <h2>Reports</h2>
      <div className="form-row">
        <label>
          Date
          <input
            type="date"
            max={getToday()}
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </label>
        <label>
          Report
          <select value={type} onChange={(e) => setType(e.target.value)}>
            <option value="daily">Daily</option>
            <option value="month-to-date">Month to date</option>
            <option value="monthly">Monthly (previous month)</option>
          </select>
        </label>
      </div>

      {error && <p className="error">{error}</p>}

      {report && (
        <h3>
          {formatDate(report.from)}
          {type !== 'daily' && ` - ${formatDate(report.to)}`}
        </h3>
      )}

      {report && report.count === 0 && <p>No readings for this period.</p>}

      {report && report.count > 0 && (
        <>
          <div className="stats">
            <div>Highest <strong>{report.highest}</strong></div>
            <div>Lowest <strong>{report.lowest}</strong></div>
            <div>Average <strong>{report.average}</strong></div>
            <div>Readings <strong>{report.count}</strong></div>
          </div>

          {type === 'daily' ? (
            <table>
              <tbody>
                {report.readings.map((reading) => (
                  <tr key={reading.id}>
                    <td>{SLOTS[reading.slot]}</td>
                    <td>{reading.value} mg/dl</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <ReadingsChart report={report} />
          )}
        </>
      )}
    </div>
  );
}
