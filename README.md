# Weighing Scale Web Application

A monolithic web application for weighing scale service providers. Captures vehicle tare (empty) and loaded weights via serial-connected scales, records transaction details, manages customer data, and supports notifications.

## Project Structure

```
├── backend/              # NestJS API (port 3000)
├── frontend/             # React + Vite SPA (port 5173)
├── deploy-package/       # Production-ready bundled output
├── docs/                 # Additional documentation
├── DEPLOYMENT_GUIDE.md   # Production deployment steps
├── LOCAL_TESTING.md      # Local development guide
├── design.md             # Technical architecture
├── requirements.md       # EARS requirements
└── tasks.md              # Implementation tasks
```

## Quick Start (Local)

```bash
# Backend
cd backend && npm install && npm run start:dev

# Frontend (separate terminal)
cd frontend && npm install && npm run dev
```

Open http://localhost:5173 in your browser.

## Production Deployment

See [DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md) for production setup. The `deploy-package/` folder contains everything needed to run the app — just `npm install` in `deploy-package/backend/` then `pm2 start ecosystem.config.js`.

## Architecture

See [architecture.mermaid](architecture.mermaid) for the current system diagram.

## Key Features

- **Serial scale integration** — reads live weight from COM ports via `serialport`
- **Customer auto-save** — new contact numbers automatically added to customer master
- **Multi-station support** — configure scales, cameras, and payment modes per station
- **SQLite database** — no external database server required
- **Audit trail** — all weighing transactions logged with operator and timestamp

## Known Fixes

- Scale COM port save error ("Failed to save device") — fixed by adding proper update endpoints and TypeORM relation handling. See [docs/scale-comport-save-fix.md](docs/scale-comport-save-fix.md).
