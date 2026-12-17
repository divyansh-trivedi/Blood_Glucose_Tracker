const { app, pool, request, resetDatabase, registerUser } = require('./helpers');

let auth;

beforeEach(async () => {
  await resetDatabase();
  auth = await registerUser('patient@example.com');
});
afterAll(() => pool.end());

const addReading = (data, headers = auth) =>
  request(app)
    .post('/readings')
    .set(headers)
    .send({ date: '2026-01-10', slot: 'morning', value: 110, ...data });

test('needs login', async () => {
  const res = await request(app).get('/readings');
  expect(res.status).toBe(401);
});

test('adds, edits and deletes a reading', async () => {
  const added = await addReading();
  expect(added.status).toBe(201);
  expect(added.body).toMatchObject({ date: '2026-01-10', slot: 'morning', value: 110 });

  const edited = await request(app)
    .put(`/readings/${added.body.id}`)
    .set(auth)
    .send({ date: '2026-01-10', slot: 'morning', value: 125 });
  expect(edited.body.value).toBe(125);

  const deleted = await request(app).delete(`/readings/${added.body.id}`).set(auth);
  expect(deleted.status).toBe(204);

  const list = await request(app).get('/readings').set(auth);
  expect(list.body.total).toBe(0);
});

test('allows only one reading per slot per day', async () => {
  await addReading({ slot: 'after_lunch' });
  const res = await addReading({ slot: 'after_lunch', value: 150 });

  expect(res.status).toBe(409);
  expect(res.body.error).toBe('You already have an After lunch reading for this date.');
});

test('cannot move a reading to a slot that is already used', async () => {
  await addReading({ slot: 'morning' });
  const second = await addReading({ slot: 'after_lunch' });

  const res = await request(app)
    .put(`/readings/${second.body.id}`)
    .set(auth)
    .send({ date: '2026-01-10', slot: 'morning', value: 110 });
  expect(res.status).toBe(409);
  expect(res.body.error).toBe('You already have a Morning reading for this date.');
});

test('allows maximum 4 readings per day', async () => {
  for (const slot of ['morning', 'after_breakfast', 'after_lunch', 'after_dinner']) {
    expect((await addReading({ slot })).status).toBe(201);
  }
  const res = await addReading({ slot: 'morning' });
  expect(res.status).toBe(409);
  expect(res.body.error).toBe('You can add only 4 readings per day.');
});

test('a user cannot see or change readings of another user', async () => {
  const { body: reading } = await addReading();
  const other = await registerUser('other@example.com');

  const list = await request(app).get('/readings').set(other);
  expect(list.body.readings).toEqual([]);

  const edit = await request(app)
    .put(`/readings/${reading.id}`)
    .set(other)
    .send({ date: '2026-01-10', slot: 'morning', value: 200 });
  expect(edit.status).toBe(404);

  const del = await request(app).delete(`/readings/${reading.id}`).set(other);
  expect(del.status).toBe(404);
});

test('returns readings page by page, newest first', async () => {
  await addReading({ date: '2026-01-10' });
  await addReading({ date: '2026-01-11' });
  await addReading({ date: '2026-01-12' });

  const res = await request(app).get('/readings?page=2&limit=2').set(auth);
  expect(res.body).toMatchObject({ page: 2, total: 3, totalPages: 2 });
  expect(res.body.readings.map((r) => r.date)).toEqual(['2026-01-10']);
});

test('gives 400 for an invalid id', async () => {
  const res = await request(app).delete('/readings/abc').set(auth);
  expect(res.status).toBe(400);
});
