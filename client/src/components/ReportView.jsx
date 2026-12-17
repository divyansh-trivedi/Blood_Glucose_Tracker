import { useEffect, useState } from 'react';
import ReadingsChart from './ReadingsChart';
import { api } from '../utils/api';
import { formatDate, getToday } from '../utils/dates';
import { getSlotLabel } from '../utils/slots';

const REPORT_TYPES = [
  { id: 'daily', label: 'Daily' },
  { id: 'month-to-date', label: 'Month to date' },
  { id: 'monthly', label: 'Previous month' },
];

// basePath is the API path of the reports, e.g. "/reports"
export default function ReportView({ basePath }) {
  const [type, setType] = useState('daily');
  const [date, setDate] = useState(getToday());
  const [report, setReport] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!date) return;

    // ignore the response if the user has already switched to another report
    let ignore = false;
    api(`${basePath}/${type}?date=${date}`)
      .then((data) => {
        if (ignore) return;
        setReport(data);
        setError('');
      })
      .catch((err) => {
        if (!ignore) setError(err.message);
      });

    return () => {
      ignore = true;
    };
  }, [basePath, type, date]);

  return (
    <section className="card">
      <div className="report-controls">
        <div>
          <label htmlFor="report-date">Date</label>
          <input
            id="report-date"
            type="date"
            max={getToday()}
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </div>
        <div className="tabs">
          {REPORT_TYPES.map((t) => (
            <button
              key={t.id}
              className={t.id === type ? '' : 'secondary'}
              aria-pressed={t.id === type}
              onClick={() => setType(t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {error && <p className="error" role="alert">{error}</p>}
      {report && !error && <ReportResult report={report} />}
    </section>
  );
}

function ReportResult({ report }) {
  const isDaily = report.type === 'daily';

  return (
    <>
      <h2>
        {formatDate(report.from)}
        {!isDaily && ` - ${formatDate(report.to)}`}
      </h2>

      {report.count === 0 ? (
        <p className="empty">No readings for this period.</p>
      ) : (
        <>
          <div className="stats">
            <Stat label="Highest" value={report.highest} unit="mg/dl" />
            <Stat label="Lowest" value={report.lowest} unit="mg/dl" />
            <Stat label="Average" value={report.average.toFixed(1)} unit="mg/dl" />
            <Stat label="Readings" value={report.count} />
          </div>

          {!isDaily && (
            <ReadingsChart readings={report.readings} from={report.from} to={report.to} />
          )}

          {isDaily && (
            <table>
              <thead>
                <tr>
                  <th>Slot</th>
                  <th>mg/dl</th>
                </tr>
              </thead>
              <tbody>
                {report.readings.map((reading) => (
                  <tr key={reading.id}>
                    <td>{getSlotLabel(reading.slot)}</td>
                    <td>{reading.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </>
      )}
    </>
  );
}

function Stat({ label, value, unit }) {
  return (
    <div className="stat">
      <span className="muted">{label}</span>
      <strong>{value}</strong>
      <span className="muted">{unit}</span>
    </div>
  );
}
