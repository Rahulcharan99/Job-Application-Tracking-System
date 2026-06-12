# Job Application Tracking System

A full-stack application to track job applications and generate analytics, built with **React (Vite)**, **Node.js/Express**, and **PostgreSQL**.

## Tech Stack

- **Frontend**: React 18 + Vite, React Router, Axios, Recharts (charts)
- **Backend**: Node.js + Express (RESTful API), JWT authentication
- **Database**: PostgreSQL
- **Migrations**: node-pg-migrate (Alembic-equivalent for Node)

## Project Structure

```
job-tracker/
├── backend/
│   ├── src/
│   │   ├── db/
│   │   │   ├── pool.js          # PostgreSQL connection pool
│   │   │   └── schema.sql       # Reference SQL schema
│   │   ├── middleware/
│   │   │   └── auth.js          # JWT auth middleware
│   │   ├── migrations/
│   │   │   ├── ..._create-users.js
│   │   │   └── ..._create-job-applications.js
│   │   ├── routes/
│   │   │   ├── auth.js          # /auth/register, /auth/login
│   │   │   ├── applications.js  # /applications CRUD
│   │   │   └── analytics.js     # /analytics/status, /analytics/time-series
│   │   └── index.js             # Express app entrypoint
│   ├── .env.example
│   ├── .pg-migrate.json
│   └── package.json
└── frontend/
    ├── src/
    │   ├── api/client.js        # Axios instance with JWT interceptor
    │   ├── components/
    │   │   └── ApplicationForm.jsx
    │   ├── pages/
    │   │   ├── Login.jsx
    │   │   ├── Register.jsx
    │   │   ├── Dashboard.jsx    # List + filters + pagination
    │   │   └── Analytics.jsx    # Status pie chart + monthly bar chart
    │   ├── App.jsx
    │   ├── main.jsx
    │   └── index.css
    ├── .env.example
    ├── index.html
    └── package.json
```

---

## Prerequisites

Install these before starting:

1. **Node.js** v18+ (https://nodejs.org)
2. **PostgreSQL** v14+ (https://www.postgresql.org/download/)
3. **Visual Studio Code** (https://code.visualstudio.com/)
4. (Optional) **Postman** or **Thunder Client** VS Code extension to test the API

---

## Step-by-Step Setup (in VS Code)

### 1. Open the project

Open the `job-tracker` folder in VS Code (`File > Open Folder...`). Open two integrated terminals (Terminal > New Terminal) — one for `backend`, one for `frontend`.

### 2. Create the PostgreSQL database

Open `psql` or pgAdmin and run:

```sql
CREATE DATABASE job_tracker;
```

(Use the default `postgres` superuser, or create a dedicated user and update credentials accordingly.)

### 3. Configure the backend

In the **backend terminal**:

```bash
cd backend
cp .env.example .env
```

Edit `.env` and set your actual PostgreSQL credentials:

```
PORT=5000
DATABASE_URL=postgres://<username>:<password>@localhost:5432/job_tracker
JWT_SECRET=replace_with_a_long_random_string
NODE_ENV=development
```

### 4. Install backend dependencies

```bash
npm install
```

### 5. Run database migrations

This creates the `users` and `job_applications` tables (with indexes and constraints), equivalent to Alembic migrations:

```bash
npm run migrate
```

You should see output confirming both migrations ran successfully. To verify, connect via `psql`:

```sql
\c job_tracker
\dt
```

You should see `users`, `job_applications`, and `pgmigrations` tables.

> To roll back the last migration: `npm run migrate:down`

### 6. Start the backend server

```bash
npm run dev
```

The API will run at `http://localhost:5000`. You should see:
```
Server running on http://localhost:5000
```

Test it:
```bash
curl http://localhost:5000/health
```

### 7. Configure and run the frontend

Open the **second terminal**:

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

The frontend will run at `http://localhost:3000` (Vite will print the exact URL).

### 8. Use the application

1. Open `http://localhost:3000` in your browser.
2. You'll be redirected to **Register** — create an account (name, email, password ≥ 6 chars).
3. After registering, you're auto-logged-in and redirected to the **Dashboard**.
4. Add job applications via the form (Company, Role, Status, Notes).
5. Use the filters (Company, Role, Status) and pagination to browse applications.
6. Click **Analytics** in the nav bar to view:
   - Status distribution (pie chart)
   - Applications per month (bar chart, last 12 months)
7. Click **Logout** to clear your session token.

---

## API Reference

All `/applications` and `/analytics` routes require header:
```
Authorization: Bearer <JWT_TOKEN>
```
(Token returned from `/auth/login` or `/auth/register`)

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/auth/register` | Create user account, returns JWT |
| POST | `/auth/login` | Login, returns JWT |
| GET | `/applications?page=1&limit=10&company=&role=&status=&sortBy=&sortOrder=` | Paginated, filterable list |
| GET | `/applications/:id` | Get single application |
| POST | `/applications` | Create application `{company, role, status, notes}` |
| PUT | `/applications/:id` | Update application |
| DELETE | `/applications/:id` | Delete application |
| GET | `/analytics/status` | Status distribution counts |
| GET | `/analytics/time-series?months=12` | Monthly application counts |

### Status values
`Applied`, `Interview`, `Offer`, `Rejected` (enforced via DB CHECK constraint and validation)

---

## Database Schema

```sql
users (
  id SERIAL PRIMARY KEY,
  name TEXT,
  email TEXT UNIQUE,
  password_hash TEXT,
  created_at TIMESTAMP DEFAULT NOW()
)

job_applications (
  id SERIAL PRIMARY KEY,
  user_id INT REFERENCES users(id) ON DELETE CASCADE,
  company TEXT,
  role TEXT,
  status TEXT CHECK (status IN ('Applied','Interview','Offer','Rejected')),
  notes TEXT,
  created_at TIMESTAMP DEFAULT NOW()
)
```

**Indexes** (for search/filter performance): `email` (users); `user_id`, `company`, `role`, `status`, `created_at` (job_applications).

See `backend/src/db/schema.sql` for the raw SQL, and `backend/src/migrations/` for the versioned migration files.

---

## Troubleshooting

- **`ECONNREFUSED` on migrate/start**: PostgreSQL isn't running, or `DATABASE_URL` credentials/port are wrong.
- **`relation "users" does not exist`**: Migrations haven't run — execute `npm run migrate` in `backend/`.
- **401 errors from frontend**: Token expired or missing — log out and log back in.
- **CORS errors**: Ensure backend is running on port 5000 and `VITE_API_URL` in `frontend/.env` matches.
- **Port already in use**: Change `PORT` in `backend/.env` or the Vite port in `frontend/vite.config.js`.

---

## Production Notes

- Replace `JWT_SECRET` with a strong random value and never commit `.env`.
- Run `npm run build` in `frontend/` to produce static assets for deployment.
- Use a process manager (e.g., PM2) or containerize the backend for production.
- Consider adding rate limiting and HTTPS termination via a reverse proxy (nginx).
