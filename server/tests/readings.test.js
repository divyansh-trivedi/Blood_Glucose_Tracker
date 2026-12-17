const { app, pool, request, resetDatabase, createUser } = require('./helpers');

let auth;

beforeEach(async () => {
  await resetDatabase();
  auth = await createUser('patient@example.com');
});
afterAll(() => pool.end());

const valid = { date: '2026-01-10', slot: 'morning', value: 110 };
const add = (changes) =>
  request(app).post('/readings').set(auth).send({ ...valid, ...changes });

test('adds, edits and deletes a reading', async () => {
  const added = await add();
  expect(added.status).toBe(201);
  const url = `/readings/${added.body.id}`;

  const edited = await request(app).put(url).set(auth).send({ ...valid, value: 125 });
  expect(edited.body.value).toBe(125);

  await request(app).delete(url).set(auth);
  const list = await request(app).get('/readings').set(auth);
  expect(list.body.total).toBe(0);
});

test.each([
  [{ value: '' }, 'Please enter a glucose value.'],
  [{ value: 39 }, 'Value must be between 40 and 600 mg/dl.'],
  [{ value: 601 }, 'Value must be between 40 and 600 mg/dl.'],
  [{ value: 110.5 }, 'Value must be a whole number.'],
  [{ date: '2999-01-01' }, 'Date cannot be in the future.'],
])('rejects %o', async (changes, message) => {
  const res = await add(changes);
  expect(res.status).toBe(400);
  expect(res.body.error).toBe(message);
});

test('accepts the limits 40 and 600', async () => {
  expect((await add({ slot: 'morning', value: 40 })).status).toBe(201);
  expect((await add({ slot: 'after_lunch', value: 600 })).status).toBe(201);
});

test('allows only one reading per slot per day', async () => {
  await add({ slot: 'after_lunch' });
  const res = await add({ slot: 'after_lunch' });
  expect(res.body.error).toBe('You already have an After lunch reading for this date.');
});

test('allows maximum 4 readings per day', async () => {
  await add({ slot: 'morning' });
  await add({ slot: 'after_breakfast' });
  await add({ slot: 'after_lunch' });
  await add({ slot: 'after_dinner' });

  const res = await add({ slot: 'morning' });
  expect(res.body.error).toBe('You can add only 4 readings per day.');
});

test('a user cannot see or edit readings of another user', async () => {
  const reading = await add();
  const other = await createUser('other@example.com');

  const list = await request(app).get('/readings').set(other);
  expect(list.body.readings).toEqual([]);

  const edit = await request(app).put(`/readings/${reading.body.id}`).set(other).send(valid);
  expect(edit.status).toBe(404);
});

test('returns readings page by page', async () => {
  await add({ date: '2026-01-10' });
  await add({ date: '2026-01-11' });
  await add({ date: '2026-01-12' });

  const res = await request(app).get('/readings?page=2&limit=2').set(auth);
  expect(res.body.totalPages).toBe(2);
  expect(res.body.readings.length).toBe(1);
  expect(res.body.readings[0].date).toBe('2026-01-10');
});
