# Local Development & Testing Guide

## Prerequisites
- **Node.js (v20+)** — includes npm
- **SQLite3 driver** — installed via `npm install sqlite3` in the backend folder

## 1. Run the Backend (NestJS)

```bash
cd backend
npm install
npm run start:dev
```

- **API URL**: http://localhost:3000
- **Environment**: Uses SQLite by default (`database.sqlite`), or set DB env vars for PostgreSQL

## 2. Run the Frontend (Vite)

Open a new terminal:

```bash
cd frontend
npm install
npm run dev
```

- **App URL**: http://localhost:5173

The Vite dev server proxies API calls to the backend automatically.

## 3. Seeding Test Data

If the database is empty:

```bash
cd backend
npx ts-node -r tsconfig-paths/register src/seed.ts
```

This creates a default station, scale (COM1, 9600 baud), and payment modes.

## 4. Building for Production

```bash
# In backend
cd backend && npm run build && npm run bundle

# In frontend
cd frontend && npm run build && npm run bundle

# Run via PM2 (from project root)
pm2 start ecosystem.config.js
```

## 5. Running Tests

```bash
npm run test           # Unit tests
npm run test:e2e       # E2E tests
```

## 6. Mocking Weighing Scale Data

Test without physical hardware:

- **COM Port Emulator**: Tools like **com0com** (Windows) to create virtual COM pairs
- **Serial Terminal**: Send weight strings like `150.0kg` to the virtual COM port to see the UI update
- **Virtual Scale Script**: Run `src/virtual-scale.js` for automated weight generation
