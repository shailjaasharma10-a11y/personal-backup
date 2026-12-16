# ViewShift — Viewport Converter

Upload a UI screenshot and let Claude AI regenerate it for any other viewport (mobile, tablet, desktop). Compare input and output side-by-side with an adjustable frame width slider.

---

## Setup

### 1. Backend (FastAPI)

```bash
cd viewport-converter/backend

# Install dependencies
pip install -r requirements.txt

# Add your Anthropic API key to .env
echo "ANTHROPIC_API_KEY=sk-ant-..." > .env

# Start the server
uvicorn main:app --reload --port 8000
```

The backend runs at `http://localhost:8000`.

### 2. Frontend (React + Vite)

```bash
cd viewport-converter/frontend

# Install dependencies
npm install

# Start the dev server
npm run dev
```

The frontend runs at `http://localhost:5173`.

---

## API Key

Add your Anthropic API key to `backend/.env`:

```
ANTHROPIC_API_KEY=sk-ant-your-key-here
```

Get a key at https://console.anthropic.com/

---

## Notes

- CORS is configured in FastAPI to allow `http://localhost:5173` only.
- The Vite dev server proxies `/api/*` requests to `http://localhost:8000`.
- The app uses `claude-sonnet-4-20250514` for both viewport detection and layout conversion.
- Conversions may take 15–30 seconds depending on image size and complexity.

---

## Usage

1. Drop or click to upload a UI screenshot in the left sidebar.
2. Claude auto-detects the viewport type (mobile / tablet / desktop).
3. Select a target viewport and adjust the frame width if desired.
4. Click **Convert →** to generate the adapted layout.
5. Both panels show side-by-side; the output iframe respects the frame width slider in real time.
