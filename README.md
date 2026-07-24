# Habit Tracker — Desk Greenhouse

A full-stack office habit tracker that watches three things you asked for:

1. **Unhealthy food alerts** — the moment you log a food as "unhealthy," you get an instant alert.
2. **Water reminders** — if you haven't logged drinking water in the last N hours (default 2), you get a reminder.
3. **Plant watering reminders** — if you haven't logged watering your desk plant in the last N hours (default 24), you get a reminder.

Alerts show up as in-app "ticket" notifications and, if you allow it, as real desktop browser notifications — so they'll pop up even if the tab isn't focused, as long as it's open.

## Stack

- **Backend:** Node.js, Express, SQLite (via `better-sqlite3`), `node-cron` for the reminder scheduler.
- **Frontend:** React (Vite), Tailwind CSS.
- **Database:** SQLite file, stored at `backend/data/habit-tracker.db` (auto-created, gitignored).

## Project structure

```
habit-tracker/
├── backend/
│   ├── src/
│   │   ├── server.js          # Express app entrypoint
│   │   ├── scheduler.js       # cron job checking water/plant gaps every 5 min
│   │   ├── notifications.js   # notification creation helpers
│   │   ├── db/database.js     # SQLite schema + connection
│   │   └── routes/            # /food, /water, /plant, /notifications, /status
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── App.jsx            # dashboard layout
│   │   ├── api.js             # fetch wrapper for the backend API
│   │   └── components/        # GaugeCard, FoodLogger, NotificationTicket, Ledger
│   └── package.json
├── package.json                # convenience scripts to run both at once
└── README.md
```

## Running it locally

You need Node.js 18+ installed.

```bash
# from the project root
npm run install:all   # installs both backend and frontend dependencies
npm run dev            # runs backend (port 4000) and frontend (port 5173) together
```

Then open the frontend at **http://localhost:5173**. The backend API runs at **http://localhost:4000/api**.

If you'd rather run them separately, in two terminals:

```bash
cd backend && npm install && npm start     # http://localhost:4000
cd frontend && npm install && npm run dev  # http://localhost:5173
```

The first time the backend starts it creates `backend/data/habit-tracker.db` automatically — nothing to configure.

## How the alerts work

- **Food:** `POST /api/food` with `{ food_name, category: "healthy" | "unhealthy" }`. If `category` is `unhealthy`, the API immediately creates a notification and returns it in the response — the frontend shows it as a ticket right away.
- **Water / Plant:** a cron job in `backend/src/scheduler.js` runs every 5 minutes, checks how long it's been since your last water log / plant log, and creates a reminder notification once the gap passes the configured threshold. It won't spam you — it waits at least one full reminder interval before creating another reminder of the same type.
- The frontend polls `/api/status` and `/api/notifications` every 20 seconds and displays new ones as ticket-style cards, plus a native browser notification if you've granted permission.

## Changing the reminder thresholds

```bash
curl -X PUT http://localhost:4000/api/status/settings \
  -H "Content-Type: application/json" \
  -d '{"water_reminder_hours": 1.5, "plant_reminder_hours": 12}'
```

## API reference

| Method | Path                          | Description                              |
|--------|-------------------------------|-------------------------------------------|
| GET    | `/api/health`                 | Health check                              |
| GET    | `/api/food`                   | Last 100 food logs                        |
| POST   | `/api/food`                   | Log a food (`food_name`, `category`)      |
| GET    | `/api/water`                  | Last 100 water logs                       |
| POST   | `/api/water`                  | Log water (`amount_ml`, default 250)      |
| GET    | `/api/plant`                  | Last 100 plant-watering logs              |
| POST   | `/api/plant`                  | Log that you watered the plant            |
| GET    | `/api/notifications`          | Unread notifications (`?all=true` for all)|
| POST   | `/api/notifications/:id/read` | Mark one notification as read             |
| POST   | `/api/notifications/read-all` | Mark all as read                          |
| GET    | `/api/status`                 | Dashboard summary + current settings      |
| PUT    | `/api/status/settings`        | Update reminder thresholds                |

## Pushing this to GitHub

From the `habit-tracker` folder:

```bash
git add .
git commit -m "Initial commit: office habit tracker"
git branch -M main
git remote add origin https://github.com/<your-username>/<your-repo-name>.git
git push -u origin main
```

(Create the empty repo on GitHub first via github.com/new, without a README, so there's no merge conflict.)

## Deploying beyond localhost

- **Backend:** any Node host works (Render, Railway, Fly.io, a small VPS). SQLite is file-based, so make sure the host gives you persistent disk, or swap `better-sqlite3` for a hosted Postgres if you want it fully cloud-native.
- **Frontend:** deploy the `frontend` folder to Vercel/Netlify, and set `VITE_API_URL` to your deployed backend's URL (see `frontend/.env.example`).
- **Desktop notifications:** browser notifications only fire while the tab is open somewhere (can be backgrounded/minimized). For true "even when the browser is closed" alerts you'd need a native app or a push-notification service — happy to build that next if you want it.
