# HabitSync — Full-Stack Habit Tracker

A production-quality MERN stack habit tracker with JWT auth, streak calculations, and analytics.

## Quick Start

Open **two separate terminal windows** in the project root (`DBMS PRo`).

### Terminal 1 — Backend

```bash
cd Backend
npm run dev
```

Server starts on **http://localhost:5000**

### Terminal 2 — Frontend

```bash
cd frontend
npm run dev
```

App opens at **http://localhost:5173**

> Make sure MongoDB is running locally on port 27017, or update `MONGO_URI` in `Backend/.env`.

---

## Environment Variables

**`Backend/.env`**
```
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/habit_tracker
JWT_SECRET=supersecret123
```

---

## Project Structure

```
DBMS PRo/
├── Backend/
│   ├── config/
│   │   └── db.js               # Mongoose connection
│   ├── controllers/
│   │   ├── authController.js   # Register, Login, Me
│   │   ├── habitController.js  # CRUD + streak recalculation
│   │   └── analyticsController.js  # MongoDB aggregation pipelines
│   ├── middleware/
│   │   └── authMiddleware.js   # JWT protect middleware
│   ├── models/
│   │   ├── User.js             # bcrypt password hashing
│   │   ├── Habit.js            # title, category, streak
│   │   └── Log.js              # date, status (done/missed), unique index
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── habitRoutes.js
│   │   └── analyticsRoutes.js
│   ├── server.js               # Express app entry
│   └── .env
│
└── frontend/
    └── src/
        ├── api/
        │   └── axios.js        # Centralized Axios instance + interceptors
        ├── context/
        │   └── AuthContext.jsx # Auth state + localStorage persistence
        ├── components/
        │   ├── Navbar.jsx      # Sticky nav with active link highlighting
        │   ├── HabitCard.jsx   # Per-card log + streak display
        │   └── AddHabitModal.jsx # Category grid + emoji picker
        └── pages/
            ├── Login.jsx
            ├── Register.jsx
            ├── Dashboard.jsx   # Stats bar + category filter + habit grid
            └── Analytics.jsx   # Bar chart + area chart + habit table
```

## API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | /api/auth/register | ❌ | Register user |
| POST | /api/auth/login | ❌ | Login, returns JWT |
| GET | /api/auth/me | ✅ | Get current user |
| GET | /api/habits | ✅ | Get user's habits |
| POST | /api/habits | ✅ | Create habit |
| DELETE | /api/habits/:id | ✅ | Delete habit + logs |
| GET | /api/habits/:id/log | ✅ | Get logs for habit |
| POST | /api/habits/:id/log | ✅ | Log done/missed |
| GET | /api/analytics | ✅ | Aggregated analytics |
