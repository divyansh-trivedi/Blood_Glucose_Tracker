const { app, pool, request, resetDatabase, registerUser } = require('./helpers');

let patient;
let doctor;

beforeEach(async () => {
  await resetDatabase();
  patient = await registerUser('patient@example.com'); // gets id 1
  doctor = await registerUser('doctor@example.com', { role: 'doctor' });
});
afterAll(() => pool.end());

const assignDoctor = (email) => request(app).put('/my-doctor').set(patient).send({ email });
const openReport = (headers) =>
  request(app).get('/doctor/patients/1/reports/daily?date=2026-01-10').set(headers);

test('doctor can see reports of an assigned patient', async () => {
  await request(app)
    .post('/readings')
    .set(patient)
    .send({ date: '2026-01-10', slot: 'morning', value: 110 });
  await assignDoctor('doctor@example.com');

  const list = await request(app).get('/doctor/patients').set(doctor);
  expect(list.body.map((p) => p.email)).toEqual(['patient@example.com']);

  const report = await openReport(doctor);
  expect(report.body).toMatchObject({ highest: 110, count: 1 });
});

test('doctor cannot see patients who are not assigned', async () => {
  expect((await openReport(doctor)).status).toBe(404);

  // access is gone again after the patient removes the doctor
  await assignDoctor('doctor@example.com');
  expect((await openReport(doctor)).status).toBe(200);
  await request(app).delete('/my-doctor').set(patient);
  expect((await openReport(doctor)).status).toBe(404);
});

test('patient cannot use the doctor routes', async () => {
  expect((await openReport(patient)).status).toBe(403);
});

test('only a doctor account can be assigned', async () => {
  await registerUser('friend@example.com');
  const res = await assignDoctor('friend@example.com');
  expect(res.status).toBe(404);
  expect(res.body.error).toBe('No doctor found with this email.');
});
