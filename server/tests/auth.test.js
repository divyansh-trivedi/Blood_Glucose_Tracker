const { app, pool, request, resetDatabase } = require('./helpers');

const user = { name: 'Asha', email: 'asha@example.com', password: 'secret123' };

beforeEach(resetDatabase);
afterAll(() => pool.end());

test('registers a user and stores the password hashed', async () => {
  const res = await request(app).post('/auth/register').send(user);
  expect(res.status).toBe(201);

  const result = await pool.query('SELECT password_hash FROM users');
  expect(result.rows[0].password_hash).toMatch(/^\$2b\$/);
});

test('same email cannot be registered twice', async () => {
  await request(app).post('/auth/register').send(user);
  const res = await request(app).post('/auth/register').send(user);
  expect(res.body.error).toBe('This email is already registered.');
});

test('login works only with the correct password', async () => {
  await request(app).post('/auth/register').send(user);

  const correct = await request(app).post('/auth/login').send(user);
  expect(correct.status).toBe(200);

  const wrong = await request(app).post('/auth/login').send({ ...user, password: 'wrong' });
  expect(wrong.status).toBe(401);
});
