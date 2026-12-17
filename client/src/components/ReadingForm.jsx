import { useState } from 'react';
import { api } from '../utils/api';
import { SLOTS, getToday } from '../utils/helpers';

// "reading" is passed only when editing
export default function ReadingForm({ reading, onSaved, onCancel }) {
  const [date, setDate] = useState(reading ? reading.date : getToday());
  const [slot, setSlot] = useState(reading ? reading.slot : 'morning');
  const [value, setValue] = useState(reading ? reading.value : '');
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      if (reading) {
        await api(`/readings/${reading.id}`, 'PUT', { date, slot, value });
      } else {
        await api('/readings', 'POST', { date, slot, value });
      }
      setValue('');
      setError('');
      onSaved();
    } catch (err) {
      setError(err.message);
    }
  }

  // noValidate: show our own error messages instead of the browser's
  return (
    <form className="card" onSubmit={handleSubmit} noValidate>
      <h2>{reading ? 'Edit reading' : 'Add reading'}</h2>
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
          Time slot
          <select value={slot} onChange={(e) => setSlot(e.target.value)}>
            {Object.keys(SLOTS).map((key) => (
              <option key={key} value={key}>{SLOTS[key]}</option>
            ))}
          </select>
        </label>
        <label>
          Glucose (mg/dl)
          <input type="number" value={value} onChange={(e) => setValue(e.target.value)} />
        </label>
        <button>{reading ? 'Save' : 'Add'}</button>
        {reading && (
          <button type="button" className="secondary" onClick={onCancel}>Cancel</button>
        )}
      </div>
      {error && <p className="error">{error}</p>}
    </form>
  );
}
