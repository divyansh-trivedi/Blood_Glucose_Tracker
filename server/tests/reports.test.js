const { app, pool, request, resetDatabase, createUser } = require('./helpers');
const { getDateRange } = require('../src/utils/reports');

let patient;

beforeEach(async () => {
  await resetDatabase();
  patient = await createUser('patient@example.com'); // id is 1

  const readings = [
    { date: '2026-01-31', slot: 'morning', value: 90 },
    { date: '2026-02-01', slot: 'morning', value: 100 },
    { date: '2026-02-10', slot: 'after_lunch', value: 180 },
    { date: '2026-02-10', slot: 'morning', value: 120 },
    { date: '2026-02-11', slot: 'morning', value: 300 },
  ];
  for (const reading of readings) {
    await request(app).post('/readings').set(patient).send(reading);
  }
});
afterAll(() => pool.end());

const getReport = async (type, date) => {
  const res = await request(app).get(`/reports/${type}?date=${date}`).set(patient);
  return res.body;
};

test('monthly range is the whole previous month', () => {
  expect(getDateRange('monthly', '2026-10-15')).toEqual({ from: '2026-09-01', to: '2026-09-30' });
  expect(getDateRange('monthly', '2026-01-31')).toEqual({ from: '2025-12-01', to: '2025-12-31' });
});

test('daily report', async () => {
  const report = await getReport('daily', '2026-02-10');
  expect(report).toMatchObject({ highest: 180, lowest: 120, average: '150.0', count: 2 });
  expect(report.readings.map((r) => r.slot)).toEqual(['morning', 'after_lunch']);
});

test('month-to-date report stops at the selected date', async () => {
  const report = await getReport('month-to-date', '2026-02-10');
  expect(report).toMatchObject({ highest: 180, lowest: 100, average: '133.3', count: 3 });
});

test('monthly report', async () => {
  const report = await getReport('monthly', '2026-02-10');
  expect(report).toMatchObject({ highest: 90, lowest: 90, count: 1 });
});

test('report without readings', async () => {
  const report = await getReport('daily', '2025-05-05');
  expect(report).toMatchObject({ highest: null, count: 0, readings: [] });
});

test('doctor can see reports of assigned patients only', async () => {
  const doctor = await createUser('doctor@example.com', 'doctor');
  const url = '/doctor/patients/1/reports/daily?date=2026-02-10';

  const before = await request(app).get(url).set(doctor);
  expect(before.status).toBe(404);

  await request(app).put('/doctor/mine').set(patient).send({ email: 'doctor@example.com' });
  const after = await request(app).get(url).set(doctor);
  expect(after.body.count).toBe(2);

  // a patient cannot use the doctor routes
  const asPatient = await request(app).get(url).set(patient);
  expect(asPatient.status).toBe(403);
});
