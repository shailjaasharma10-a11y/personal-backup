# ViewShift — Viewport Converter

Upload a UI screenshot → AI detects its viewport (mweb / tablet / dweb) → converts it to any other viewport with adapted layout.

---

## Setup

### 1. API Key

Add your Anthropic API key to `backend/.env`:

```
ANTHROPIC_API_KEY=sk-ant-...
```

### 2. Backend

```bash
cd backend
pip install -r requirements.txt
python3 -m uvicorn main:app --reload --port 8000
```

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

---

## Notes

- CORS is configured for `http://localhost:5173` — run the frontend on that port.
- The Vite dev server proxies `/api/*` → `http://localhost:8000/*`.
- Model used: `claude-sonnet-4-20250514` with vision.
