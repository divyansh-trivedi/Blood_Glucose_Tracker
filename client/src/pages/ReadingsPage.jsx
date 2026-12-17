import { useEffect, useState } from 'react';
import ReadingForm from '../components/ReadingForm';
import { api } from '../utils/api';
import { SLOTS, formatDate } from '../utils/helpers';

export default function ReadingsPage() {
  const [readings, setReadings] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState('');

  async function loadReadings(pageNumber) {
    try {
      const data = await api(`/readings?page=${pageNumber}&limit=20`);
      setReadings(data.readings);
      setTotalPages(data.totalPages);
      setPage(pageNumber);
      setError('');
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    loadReadings(1);
  }, []);

  function handleSaved() {
    setEditing(null);
    loadReadings(page);
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this reading?')) return;
    try {
      await api(`/readings/${id}`, 'DELETE');
      setEditing(null);
      // go to the previous page if this was the last reading on the page
      loadReadings(readings.length === 1 && page > 1 ? page - 1 : page);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <>
      {/* key makes React reset the form when another reading is edited */}
      <ReadingForm
        key={editing ? editing.id : 'new'}
        reading={editing}
        onSaved={handleSaved}
        onCancel={() => setEditing(null)}
      />

      <div className="card">
        <h2>My readings</h2>
        {error && <p className="error">{error}</p>}
        {readings.length === 0 && !error && <p>No readings yet. Add your first one above.</p>}

        <table>
          <tbody>
            {readings.map((reading) => (
              <tr key={reading.id}>
                <td>{formatDate(reading.date)}</td>
                <td>{SLOTS[reading.slot]}</td>
                <td>{reading.value} mg/dl</td>
                <td>
                  <button className="link" onClick={() => setEditing(reading)}>Edit</button>
                  <button className="link" onClick={() => handleDelete(reading.id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {totalPages > 1 && (
          <div className="pagination">
            <button className="secondary" disabled={page === 1} onClick={() => loadReadings(page - 1)}>
              Previous
            </button>
            <span>Page {page} of {totalPages}</span>
            <button
              className="secondary"
              disabled={page === totalPages}
              onClick={() => loadReadings(page + 1)}
            >
              Next
            </button>
          </div>
        )}
      </div>
    </>
  );
}
