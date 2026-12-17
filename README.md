# Sweety - Blood Glucose Tracker

A small web app where a diabetes patient can record up to 4 blood glucose readings a day and see daily and monthly reports.

Built with React, Node.js + Express and PostgreSQL.

## Features

- Sign up and log in
- Add, view, edit and delete readings
- Daily, month-to-date and monthly reports

Bonus tasks:

- Pagination on `GET /readings`
- Line chart of readings over the month
- Doctor role: a doctor can view reports of patients assigned to them

## Screenshots

![Readings](docs/screenshots/readings.png)
![Validation error](docs/screenshots/validation-error.png)
![Daily report](docs/screenshots/report-daily.png)
![Monthly report](docs/screenshots/report-monthly.png)
![Doctor view](docs/screenshots/doctor.png)

## How to run

You need Node.js 20.19 or newer and PostgreSQL.

### 1. Install

```bash
git clone https://github.com/divyansh-trivedi/Blood_Glucose_Tracker.git
cd Blood_Glucose_Tracker/server
npm install
cd ../client
npm install
```

### 2. Set up the database

Create two databases in psql or pgAdmin, one for the app and one for the tests:

```sql
CREATE DATABASE sweety;
CREATE DATABASE sweety_test;
```

In the `server` folder, copy `.env.example` to `.env` and change the database username, password and `JWT_SECRET`. Then create the tables and the demo data:

```bash
cd server
cp .env.example .env
npm run db:setup
npm run seed
```

Demo accounts (password for both is `demo1234`):

- Patient: demo@sweety.com
- Doctor: doctor@sweety.com

### 3. Run the server

```bash
cd server
npm run dev
```

It runs on http://localhost:4000

### 4. Run the client

```bash
cd client
cp .env.example .env
npm run dev
```

Open http://localhost:5173

### 5. Run the tests

```bash
cd server
npm test
```

The tests use the `sweety_test` database and clear it every time.

## Notes

### Assumptions

- The monthly report is for the full month before the selected date, as in the example.
- If a day already has 4 readings, the "only 4 readings per day" message is shown instead of the duplicate slot message.
- "Today" is based on the timezone of the computer running the server.
- A patient chooses their doctor by entering the doctor's email on the "My doctor" page.
- Anyone can sign up as a doctor. In a real app doctors should be verified.

### What I would improve with more time

- Let a patient remove their doctor (now they can only change it)
- Add a date filter on the readings page
- Keep the login token in an httpOnly cookie instead of localStorage
- Limit the number of login attempts
- Add frontend tests
