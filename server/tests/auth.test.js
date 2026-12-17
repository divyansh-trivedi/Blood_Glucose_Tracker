const { app, pool, request, resetDatabase } = require('./helpers');

beforeEach(resetDatabase);
afterAll(() => pool.end());

const user = { name: 'Asha', email: 'asha@example.com', password: 'secret123' };

test('registers a user and stores a hashed password', async () => {
  const res = await request(app).post('/auth/register').send(user);

  expect(res.status).toBe(201);
  expect(res.body.token).toBeDefined();
  expect(res.body.user.email).toBe(user.email);

  const { rows } = await pool.query('SELECT password_hash FROM users');
  expect(rows[0].password_hash).not.toBe(user.password);
  expect(rows[0].password_hash).toMatch(/^\$2b\$/);
});

test('does not register the same email twice', async () => {
  await request(app).post('/auth/register').send(user);
  const res = await request(app)
    .post('/auth/register')
    .send({ ...user, email: 'ASHA@example.com' });

  expect(res.status).toBe(409);
  expect(res.body.error).toBe('This email is already registered.');
});

test('logs in only with the correct password', async () => {
  await request(app).post('/auth/register').send(user);

  const ok = await request(app).post('/auth/login').send(user);
  expect(ok.status).toBe(200);

  const wrong = await request(app)
    .post('/auth/login')
    .send({ ...user, password: 'wrong' });
  expect(wrong.status).toBe(401);
});
