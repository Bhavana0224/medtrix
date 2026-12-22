# Medtrix AI

A professional frontend prototype for a multimodal patient-monitoring and early-warning system.

## Run locally

Requires Node.js 20 or newer.

```powershell
npm install
npm run dev
```

Open the URL printed by Vite, usually `http://localhost:5173`.

## Demonstration accounts

Use any valid email address and a password of at least 6 characters. Choose Administrator, Doctor, or Nurse on the login screen.

## Phase 1

This phase includes:

- Login experience and role selection
- Role-aware application shell
- Hospital overview dashboard
- Patient monitoring and patient detail views
- Live alerts interface
- Ward management
- Incident history
- Reports and analytics
- Clinical assistant placeholder
- User management and settings

All patient, alert, device, and metric data is fictional demonstration data.

## Safety notice

This prototype does not provide diagnoses, prescriptions, validated clinical thresholds, real device integrations, or hospital-approved protocols. Backend authentication, database storage, AI models, WebSockets, and RAG retrieval are intentionally outside this frontend phase.

## Phase 2 backend

The FastAPI backend uses SQLite locally for an immediately runnable setup. Set `MEDTRIX_DATABASE_URL` to a PostgreSQL URL for PostgreSQL use.

```powershell
cd backend
python -m pip install -r requirements.txt
Copy-Item .env.example .env
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```

API documentation: `http://127.0.0.1:8000/docs`

Demo accounts use password `medtrix123`:

- Administrator: `admin@medtrix.demo`
- Doctor: `doctor@medtrix.demo`
- Nurse: `nurse@medtrix.demo`

Available Phase 2 endpoints include `/api/auth/login`, `/api/auth/me`, `/api/patients`, `/api/patients/{id}/vitals`, `/api/wards`, and `/api/alerts`.

## Phase 3

Phase 3 adds a simulated vital-sign stream and a rule-based explainable detector.

- WebSocket: `ws://127.0.0.1:8000/api/simulation/ws`
- Pause: `POST /api/simulation/pause`
- Resume: `POST /api/simulation/resume`
- Reset: `POST /api/simulation/reset`

The detector uses clearly marked illustrative thresholds only. It does not represent validated clinical thresholds or diagnoses.
