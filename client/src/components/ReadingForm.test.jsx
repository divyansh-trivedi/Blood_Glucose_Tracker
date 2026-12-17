import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, test, vi } from 'vitest';
import ReadingForm from './ReadingForm';
import { getToday } from '../utils/dates';

const submit = () => userEvent.click(screen.getByRole('button', { name: /add|save/i }));

test('shows an error when the value is empty', async () => {
  const onSave = vi.fn();
  render(<ReadingForm onSave={onSave} />);
  await submit();

  expect(screen.getByRole('alert')).toHaveTextContent('Please enter a glucose value.');
  expect(onSave).not.toHaveBeenCalled();
});

test.each(['39', '601'])('does not accept %s as a value', async (value) => {
  const onSave = vi.fn();
  render(<ReadingForm onSave={onSave} />);
  await userEvent.type(screen.getByLabelText(/glucose/i), value);
  await submit();

  expect(screen.getByRole('alert')).toHaveTextContent('Value must be between 40 and 600 mg/dl.');
  expect(onSave).not.toHaveBeenCalled();
});

test('does not accept a future date', async () => {
  const onSave = vi.fn();
  render(<ReadingForm onSave={onSave} />);
  fireEvent.change(screen.getByLabelText('Date'), { target: { value: '2999-01-01' } });
  await userEvent.type(screen.getByLabelText(/glucose/i), '110');
  await submit();

  expect(screen.getByRole('alert')).toHaveTextContent('Date cannot be in the future.');
  expect(onSave).not.toHaveBeenCalled();
});

test('sends the reading when everything is valid', async () => {
  const onSave = vi.fn();
  render(<ReadingForm onSave={onSave} />);
  await userEvent.selectOptions(screen.getByLabelText('Time slot'), 'After lunch');
  await userEvent.type(screen.getByLabelText(/glucose/i), '145');
  await submit();

  expect(onSave).toHaveBeenCalledWith({ date: getToday(), slot: 'after_lunch', value: 145 });
  expect(screen.queryByRole('alert')).not.toBeInTheDocument();
});

test('shows the error returned by the server', async () => {
  const message = 'You already have an After lunch reading for this date.';
  const onSave = vi.fn().mockRejectedValue(new Error(message));
  render(<ReadingForm onSave={onSave} />);
  await userEvent.type(screen.getByLabelText(/glucose/i), '145');
  await submit();

  expect(await screen.findByRole('alert')).toHaveTextContent(message);
});

test('fills the form with the reading in edit mode', () => {
  const reading = { id: 1, date: '2026-01-10', slot: 'after_dinner', value: 160 };
  render(<ReadingForm reading={reading} onSave={vi.fn()} />);

  expect(screen.getByLabelText('Date')).toHaveValue('2026-01-10');
  expect(screen.getByLabelText('Time slot')).toHaveValue('after_dinner');
  expect(screen.getByLabelText(/glucose/i)).toHaveValue(160);
});
