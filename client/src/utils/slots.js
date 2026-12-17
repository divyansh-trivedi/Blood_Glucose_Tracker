export const SLOTS = [
  { id: 'morning', label: 'Morning (fasting)' },
  { id: 'after_breakfast', label: 'After breakfast' },
  { id: 'after_lunch', label: 'After lunch' },
  { id: 'after_dinner', label: 'After dinner' },
];

export function getSlotLabel(id) {
  return SLOTS.find((slot) => slot.id === id).label;
}
