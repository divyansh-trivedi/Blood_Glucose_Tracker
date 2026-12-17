import { useState } from 'react';
import { getToday } from '../utils/dates';
import { SLOTS } from '../utils/slots';
import { validateReading } from '../utils/validateReading';

// Used for both add and edit. When "reading" is passed the form is in edit mode.
export default function ReadingForm({ reading, onSave, onCancel }) {
  const [date, setDate] = useState(reading?.date ?? getToday());
  const [slot, setSlot] = useState(reading?.slot ?? SLOTS[0].id);
  const [value, setValue] = useState(reading?.value ?? '');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();

    const message = validateReading({ date, value });
    setError(message || '');
    if (message) return;

    setSaving(true);
    try {
      await onSave({ date, slot, value: Number(value) });
      setValue('');
    } catch (err) {
      setError(err.message);
    }
    setSaving(false);
  }

  return (
    <form className="card" onSubmit={handleSubmit} noValidate>
      <h2>{reading ? 'Edit reading' : 'Add reading'}</h2>

      <div className="form-row">
        <div>
          <label htmlFor="date">Date</label>
          <input
            id="date"
            type="date"
            max={getToday()}
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </div>
        <div>
          <label htmlFor="slot">Time slot</label>
          <select id="slot" value={slot} onChange={(e) => setSlot(e.target.value)}>
            {SLOTS.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="value">Glucose (mg/dl)</label>
          <input
            id="value"
            type="number"
            placeholder="40 - 600"
            value={value}
            onChange={(e) => setValue(e.target.value)}
          />
        </div>
        <div className="form-actions">
          <button type="submit" disabled={saving}>
            {reading ? 'Save' : 'Add'}
          </button>
          {reading && (
            <button type="button" className="secondary" onClick={onCancel}>
              Cancel
            </button>
          )}
        </div>
      </div>

      {error && <p className="error" role="alert">{error}</p>}
    </form>
  );
}
