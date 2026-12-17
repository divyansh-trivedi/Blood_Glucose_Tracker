const { app, pool, request, resetDatabase, registerUser } = require('./helpers');
const { getDateRange, calculateStats } = require('../src/utils/reports');

afterAll(() => pool.end());

describe('getDateRange', () => {
  test('matches the examples from the assignment', () => {
    expect(getDateRange('daily', '2026-10-15')).toEqual({ from: '2026-10-15', to: '2026-10-15' });
    expect(getDateRange('month-to-date', '2026-10-15')).toEqual({
      from: '2026-10-01',
      to: '2026-10-15',
    });
    expect(getDateRange('monthly', '2026-10-15')).toEqual({ from: '2026-09-01', to: '2026-09-30' });
  });

  test('monthly goes back to December when the date is in January', () => {
    expect(getDateRange('monthly', '2026-01-31')).toEqual({ from: '2025-12-01', to: '2025-12-31' });
  });

  test('monthly handles leap years', () => {
    expect(getDateRange('monthly', '2028-03-31')).toEqual({ from: '2028-02-01', to: '2028-02-29' });
  });
});

describe('calculateStats', () => {
  test('rounds the average to 1 decimal', () => {
    expect(calculateStats([100, 110, 121])).toEqual({
      highest: 121,
      lowest: 100,
      average: 110.3,
      count: 3,
    });
  });

  test('returns empty stats when there are no readings', () => {
    expect(calculateStats([])).toEqual({ highest: null, lowest: null, average: null, count: 0 });
  });
});

describe('GET /reports', () => {
  let auth;

  beforeEach(async () => {
    await resetDatabase();
    auth = await registerUser('patient@example.com');

    const readings = [
      { date: '2026-01-31', slot: 'morning', value: 90 },
      { date: '2026-02-01', slot: 'morning', value: 100 },
      { date: '2026-02-10', slot: 'after_lunch', value: 180 },
      { date: '2026-02-10', slot: 'morning', value: 120 },
      { date: '2026-02-11', slot: 'morning', value: 300 },
    ];
    for (const reading of readings) {
      await request(app).post('/readings').set(auth).send(reading);
    }
  });

  const getReport = (type, date) => request(app).get(`/reports/${type}?date=${date}`).set(auth);

  test('daily report has the stats and lists readings in slot order', async () => {
    const { body } = await getReport('daily', '2026-02-10');
    expect(body).toMatchObject({ highest: 180, lowest: 120, average: 150, count: 2 });
    expect(body.readings.map((r) => r.slot)).toEqual(['morning', 'after_lunch']);
  });

  test('month-to-date stops at the selected date', async () => {
    const { body } = await getReport('month-to-date', '2026-02-10');
    expect(body).toMatchObject({ highest: 180, lowest: 100, average: 133.3, count: 3 });
  });

  test('monthly uses only the previous month', async () => {
    const { body } = await getReport('monthly', '2026-02-10');
    expect(body).toMatchObject({ from: '2026-01-01', to: '2026-01-31', highest: 90, count: 1 });
  });

  test('does not include readings of other users', async () => {
    auth = await registerUser('other@example.com');
    const { body } = await getReport('daily', '2026-02-10');
    expect(body.count).toBe(0);
  });

  test('rejects an invalid date', async () => {
    const res = await getReport('daily', '2026-02-31');
    expect(res.status).toBe(400);
  });
});
