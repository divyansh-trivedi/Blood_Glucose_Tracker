# Sweety - Blood Glucose Tracker

A small web app where a diabetes patient can record up to 4 blood glucose readings a day and see daily and monthly reports.

**Stack:** React (Vite), Node.js + Express, PostgreSQL

## Features

- Sign up and log in (passwords hashed with bcrypt, JWT for login)
- Add, view, edit and delete readings, with all the validation rules from the assignment
- Daily, month-to-date and previous month reports (highest, lowest, average, count)

Bonus tasks done:

- Pagination on `GET /readings`
- Line chart of readings over the month (Recharts)
- React Testing Library tests for the reading form
- Doctor role: a doctor can view reports of the patients assigned to them

## Screenshots

| Readings | Validation |
| --- | --- |
| ![Readings](docs/screenshots/readings.png) | ![Validation](docs/screenshots/validation-error.png) |

| Daily report | Monthly report |
| --- | --- |
| ![Daily report](docs/screenshots/report-daily.png) | ![Monthly report](docs/screenshots/report-monthly.png) |

| Doctor view | Login |
| --- | --- |
| ![Doctor view](docs/screenshots/doctor.png) | ![Login](docs/screenshots/login.png) |

## How to run

You need Node.js 20.19+ and PostgreSQL 14+.

### 1. Install

```bash
git clone https://github.com/divyansh-trivedi/Blood_Glucose_Tracker.git
cd Blood_Glucose_Tracker

cd server && npm install
cd ../client && npm install
```

### 2. Set up the database

Create two databases, one for the app and one for the tests:

```bash
createdb -U postgres sweety
createdb -U postgres sweety_test
```

(or run `CREATE DATABASE sweety;` and `CREATE DATABASE sweety_test;` in psql / pgAdmin)

Then create the env file and update the username, password and `JWT_SECRET` in it:

```bash
cd server
cp .env.example .env
```

Create the tables and add demo data:

```bash
npm run db:setup
npm run seed
```

The seed script creates these accounts. Running it again resets them.

| Role | Email | Password |
| --- | --- | --- |
| Patient | demo@sweety.com | demo1234 |
| Doctor | doctor@sweety.com | demo1234 |

### 3. Start the server

```bash
cd server
npm run dev        # http://localhost:4000
```

### 4. Start the client

In another terminal:

```bash
cd client
cp .env.example .env
npm run dev        # http://localhost:5173
```

### 5. Run the tests

```bash
cd server && npm test    # uses the sweety_test database, its data is cleared on every run
cd client && npm test
```

## API

All routes except `/auth` need an `Authorization: Bearer <token>` header.

| Method | Route | Description |
| --- | --- | --- |
| POST | `/auth/register` | Create an account |
| POST | `/auth/login` | Log in |
| GET | `/readings?page=1&limit=20` | List own readings, newest first |
| POST | `/readings` | Add a reading `{ date, slot, value }` |
| PUT | `/readings/:id` | Edit a reading |
| DELETE | `/readings/:id` | Delete a reading |
| GET | `/reports/:type?date=2026-10-15` | `type` is `daily`, `month-to-date` or `monthly` |
| GET / PUT / DELETE | `/my-doctor` | See, set `{ email }` or remove the patient's doctor |
| GET | `/doctor/patients` | Patients of the logged in doctor |
| GET | `/doctor/patients/:id/reports/:type?date=` | Report of one patient |

`slot` is one of `morning`, `after_breakfast`, `after_lunch`, `after_dinner`.

## Notes

### Assumptions

- "Monthly" means the full month before the selected date, as in the example (15 Oct gives 1 Sep - 30 Sep).
- There are only 4 slots and each can be used once a day, so a 5th reading always breaks both rules. In that case the "only 4 readings per day" message is shown.
- The server decides what "today" is using `APP_TIMEZONE` (India by default). A user in a different timezone could be off by a day around midnight.
- Patients choose their own doctor by email, so a doctor can never add a patient without them knowing. Doctors can only view reports and do not have readings of their own.
- Anyone can sign up as a doctor. A real app would need to verify doctors.

### What I would improve with more time

- Save the timezone for each user instead of one for the whole app
- Keep the token in an httpOnly cookie instead of localStorage
- Limit the number of login attempts
- Add a date filter on the readings page
- Use a migration tool instead of a single schema.sql file
