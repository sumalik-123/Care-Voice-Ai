# CareVoice AI

An empathetic, voice-first care companion platform for senior citizens, combining
Google's Gemini API with real-time medication, appointment, and emergency-alert
management.

## Architecture

```
React + TypeScript (Vite)  →  Node.js/Express proxy  →  Python/FastAPI  →  SQLite (SQLAlchemy)
        :5173                        :4000                    :8000            carevoice.db
                                                                  │
                                                                  └──→ Gemini API (gemini-1.5-flash)
```

- **frontend/** — React + TypeScript UI (Dashboard, Voice Assistant, Medicine Journal,
  Appointments, Caregiver Monitor), styled with Tailwind CSS.
- **proxy/** — Express server that forwards all `/api/*` calls from the frontend to FastAPI.
- **backend/** — FastAPI application: REST routes, SQLAlchemy models, Gemini integration.

## 1. Prerequisites

- Python 3.10+
- Node.js 18+
- A Google AI Studio account and Gemini API key: https://aistudio.google.com/app/apikey

## 2. Backend setup (FastAPI)

```bash
cd backend
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt

cp .env.example .env
# Open .env and paste your Gemini API key into GEMINI_API_KEY

# Create tables and load one sample patient (Arthur Whitfield)
python -m app.seed

# Start the API server
uvicorn app.main:app --reload --port 8000
```

Visit http://localhost:8000/docs for the interactive API documentation (Swagger UI).

## 3. Proxy setup (Express)

```bash
cd proxy
npm install
cp .env.example .env
npm run dev      # or: npm start
```

The proxy listens on http://localhost:4000 and forwards every `/api/*` request to FastAPI.

## 4. Frontend setup (React + Vite)

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Open http://localhost:5173 in Chrome, Edge, or Safari (Web Speech API required for
voice input and audio readout).

## 5. Running everything together

Open three terminals:

```bash
# Terminal 1
cd backend && source venv/bin/activate && uvicorn app.main:app --reload --port 8000

# Terminal 2
cd proxy && npm run dev

# Terminal 3
cd frontend && npm run dev
```

Then visit **http://localhost:5173**.

## 6. Key REST API endpoints

| Module            | Method & Path                                   |
|--------------------|--------------------------------------------------|
| Patients           | `GET /api/patients/{id}`                         |
| Medicine Journal   | `GET /api/medicines/patient/{id}`                |
|                    | `PATCH /api/medicines/{id}/mark-taken`           |
| Appointments       | `GET /api/appointments/patient/{id}`             |
|                    | `POST /api/appointments/`                        |
| Emergency SOS      | `POST /api/emergency/trigger`                    |
|                    | `PATCH /api/emergency/{id}/resolve`              |
| Caregiver Monitor  | `GET /api/caregiver/dashboard/{id}`              |
| AI Chat            | `POST /api/chat/`                                |

All responses are JSON. Unhandled errors return a consistent
`{ "error": true, "message": "...", "detail": "..." }` shape.

## 7. Testing checklist

- [ ] Voice recognition captures speech and transcribes it (Chrome/Edge only)
- [ ] Speech synthesis reads assistant replies aloud
- [ ] Gemini responses are context-aware (mention real pending medicines / appointments)
- [ ] Marking a medicine as taken updates the Caregiver Monitor within 15 seconds
- [ ] Pressing SOS creates an alert visible on the Caregiver Monitor and speaks a calming message
- [ ] App works without a Gemini key (fallback responses kick in automatically)
- [ ] Responsive layout works on a phone-sized viewport

## 8. Production deployment notes

- Set `CORS_ORIGINS` (backend) and `CLIENT_ORIGIN` (proxy) to your real domain(s).
- Run FastAPI behind Uvicorn with multiple workers, e.g.
  `uvicorn app.main:app --host 0.0.0.0 --port 8000 --workers 2`.
- Build the frontend for production with `npm run build` (outputs to `frontend/dist`)
  and serve it with any static host (Nginx, Vercel, Netlify, etc.), pointing
  `VITE_API_URL` at your deployed proxy URL.
- Never commit real `.env` files — only the provided `.env.example` templates.
