import { useCallback, useEffect, useState } from 'react';
import ReadingForm from '../components/ReadingForm';
import { api } from '../utils/api';
import { formatDate } from '../utils/dates';
import { getSlotLabel } from '../utils/slots';

const PAGE_SIZE = 20;

export default function ReadingsPage() {
  const [data, setData] = useState(null);
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState('');

  const loadReadings = useCallback(async () => {
    try {
      const result = await api(`/readings?page=${page}&limit=${PAGE_SIZE}`);
      // the last reading of a page was deleted, so go one page back
      if (result.readings.length === 0 && page > 1) {
        setPage(page - 1);
        return;
      }
      setData(result);
      setError('');
    } catch (err) {
      setError(err.message);
    }
  }, [page]);

  useEffect(() => {
    loadReadings();
  }, [loadReadings]);

  async function handleSave(reading) {
    if (editing) {
      await api(`/readings/${editing.id}`, 'PUT', reading);
      setEditing(null);
    } else {
      await api('/readings', 'POST', reading);
    }
    await loadReadings();
  }

  async function handleDelete(reading) {
    if (!window.confirm('Delete this reading?')) return;
    try {
      await api(`/readings/${reading.id}`, 'DELETE');
      if (editing?.id === reading.id) setEditing(null);
      await loadReadings();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <>
      {/* key resets the form when switching between add and edit */}
      <ReadingForm
        key={editing?.id ?? 'new'}
        reading={editing}
        onSave={handleSave}
        onCancel={() => setEditing(null)}
      />

      <section className="card">
        <h2>My readings</h2>
        {error && <p className="error" role="alert">{error}</p>}
        {!data && !error && <p className="muted">Loading...</p>}
        {data?.total === 0 && (
          <p className="empty">No readings yet. Add your first one above.</p>
        )}

        {data?.total > 0 && (
          <>
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Slot</th>
                  <th>mg/dl</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {data.readings.map((reading) => (
                  <tr key={reading.id}>
                    <td>{formatDate(reading.date)}</td>
                    <td>{getSlotLabel(reading.slot)}</td>
                    <td>{reading.value}</td>
                    <td className="row-actions">
                      <button className="link-button" onClick={() => setEditing(reading)}>
                        Edit
                      </button>
                      <button className="link-button danger" onClick={() => handleDelete(reading)}>
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {data.totalPages > 1 && (
              <div className="pagination">
                <button className="secondary" disabled={page === 1} onClick={() => setPage(page - 1)}>
                  Previous
                </button>
                <span>
                  Page {page} of {data.totalPages}
                </span>
                <button
                  className="secondary"
                  disabled={page === data.totalPages}
                  onClick={() => setPage(page + 1)}
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </section>
    </>
  );
}
