# Weighing Scale Production Deployment Guide (Windows)

This document outlines how to deploy the Weighing Scale application on a Windows production machine.

## Architecture Overview

The application ships as a **single deploy package** containing bundled code that requires no `node_modules` except for the SQLite native driver (`sqlite3`). The backend runs on **NestJS** (port 3000) and the frontend is a **React SPA** served via **Express** (port 5173). Both are managed by **PM2** for process supervision and restart-on-crash.

## Deploy Package Contents

```
deploy-package/
├── ecosystem.config.js        # PM2 process config
├── backend/
│   ├── index.js               # ncc-bundled NestJS bundle
│   ├── package.json            # sqlite3 dependency
│   ├── .env                    # environment variables
│   └── build/                  # native binaries (sqlite3 driver)
└── frontend/
    ├── index.js                # ncc-bundled Express server
    ├── package.json            # minimal ESM config
    └── dist/                   # compiled React SPA (HTML, JS, CSS)
```

### Step 1: Prerequisites

Install on the production machine:

1. **Node.js (v20+ recommended)**: [Download](https://nodejs.org/) — includes npm
2. **PM2** — process manager: `npm install -g pm2`
3. **Docker Desktop (Optional)**: Required only if using PostgreSQL/RabbitMQ.

> [!NOTE]
> The app defaults to SQLite (no setup required). Use PostgreSQL for production environments requiring higher concurrency.

### Step 2: Transfer the Deploy Package

Copy the entire `deploy-package/` folder (or source code to build it via `build-deploy.ps1`) to the production machine. Place it anywhere — e.g. `C:\WeighingScale\deploy-package\`.

### Step 3: Configure the Database

Open `deploy-package\backend\.env` and ensure:

```
PORT=3000
DB_TYPE=sqlite
DB_NAME=database.sqlite
```

The `database.sqlite` file is auto-created on first startup.

#### Using PostgreSQL (Docker)
1. Start the infrastructure: `docker-compose -f docker-compose.prod.yml up -d`
2. Update `ecosystem.config.js` or `backend/.env` with the credentials found in the docker-compose file (typically `user: postgres`, `password: clasic5`, `port: 5433`).

### Step 4: Install Dependencies (SQLite only)

For **SQLite**, install the driver:
```powershell
cd deploy-package\backend
npm install
```

For **PostgreSQL**, install the pg driver:
```powershell
cd deploy-package\backend
npm install pg
```

### Step 5: Start the Application

From the `deploy-package` directory:

```powershell
pm2 start ecosystem.config.js
```

Verify both processes are running:

```powershell
pm2 status
```

Expected output:

```
┌────┬────────────────────────────┬─────────┬───────┬──────────┐
│ id │ name                       │ mode    │ status│ uptime   │
├────┼────────────────────────────┼─────────┼───────┼──────────┤
│ 0  │ weighing-scale-backend     │ fork    │ online│ ...      │
│ 1  │ weighing-scale-frontend    │ fork    │ online│ ...      │
└────┴────────────────────────────┴─────────┴───────┴──────────┘
```

### Step 6: Enable Auto-Start on Boot

```powershell
npm install -g pm2-windows-startup
pm2-startup install
pm2 save
```

### Step 7: Verify

Open a browser:

- **App UI**: http://localhost:5173
- **Backend API**: http://localhost:3000/api (Swagger, if enabled)

### Step 8: Seeding Initial Data

To populate the database with default stations, scales, and payment modes:

```powershell
cd backend
npx ts-node -r tsconfig-paths/register src/seed.ts
```

> [!IMPORTANT]
> Ensure your environment variables (DB_HOST, DB_USER, etc.) are set before running the seed script if using PostgreSQL.

### Maintenance Commands

```powershell
pm2 status          # Check process status
pm2 logs            # View real-time logs
pm2 restart all     # Restart both services
pm2 stop all        # Stop both services
pm2 delete all      # Remove from PM2 management
```

### Serial Port Setup

Ensure the physical scale is connected via USB/Serial before starting the app. Note the COM port (e.g. `COM3`) and configure it in the app's **Settings** page.

### Troubleshooting

| Symptom | Cause | Fix |
|---------|-------|-----|
| Both services crash | SQLite/PG driver missing | Run `npm install` (or `npm install pg`) in `deploy-package/backend` |
| Frontend 404 | `dist/` folder missing | Re-run `build-deploy.ps1` |
| "address already in use" | Another app on port 3000 | Change `PORT` in `.env`, restart PM2 |
| Scale disconnected | Wrong COM port / cable | Check physical connection, update Settings |
| Schema sync error | Stale/Conficting DB data | Wipe public schema: `DROP SCHEMA public CASCADE; CREATE SCHEMA public;` |
