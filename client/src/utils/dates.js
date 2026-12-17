const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// Today in the user's own timezone as YYYY-MM-DD
export function getToday() {
  return new Date().toLocaleDateString('en-CA');
}

// '2026-10-15' -> '15 Oct 2026'
export function formatDate(date) {
  const [year, month, day] = date.split('-').map(Number);
  return `${day} ${MONTHS[month - 1]} ${year}`;
}

// '2026-10-15' -> '15 Oct'
export function formatShortDate(date) {
  return formatDate(date).slice(0, -5);
}
