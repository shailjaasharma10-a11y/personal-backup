# MoveFlow AI — Neck Mobility Scan Interface

A standalone browser-based physiotherapy tool that uses real-time face tracking to guide users through neck mobility exercises with live visual feedback and AI voice coaching.

---

## What it does

1. **Environment check** — verifies lighting and face detection before starting
2. **Face mapping** — MediaPipe FaceMesh overlays 468 white glowing landmark dots on the live camera feed
3. **Guided exercise** — voice-guided neck rotation sequence with real-time rotation gauge
4. **Results report** — ROM, symmetry, and mobility age metrics with animated bars

---

## Flow

```
Goal selection → Exercise list → Environment check → Face mapping → Exercise → Results
```

### Screens

| Screen | Description |
|---|---|
| Questions | Choose goal (Desk Stiffness / Neck Tension / Posture) |
| Exercises | Filterd list with featured Neck Rotation card |
| Live | Camera + face mesh + gauge + voice coach |
| Result | ROM °, Symmetry %, Mobility Age with bar charts |

---

## Exercise: Neck Rotation (3 reps, ~80s)

| Rep | Movement |
|---|---|
| 1 | Left rotation → Right rotation |
| 2 | Chin to chest → Head back |
| 3 | Full slow circle (both directions) |

---

## Face Tracking

**Library:** MediaPipe FaceMesh (CDN)  
**Landmarks:** 468 points, `refineLandmarks: true`  
**Rendering:** White glowing dots superimposed on live video  
**Frame rate:** Dedicated 30fps send loop (independent of 60fps draw loop)

### Coordinate mapping
MediaPipe gives normalised `[0,1]` coords. These are mapped to canvas pixels accounting for:
- `object-fit: cover` scaling (scale = `max(canvasW/vidW, canvasH/vidH)`)
- `transform: scaleX(-1)` mirror on the video element (x is flipped)

```js
function lmToCanvas(lm, W, H) {
  const scale = Math.max(W / vidW, H / vidH);
  const dW = vidW * scale, dH = vidH * scale;
  const ox = (W - dW) / 2, oy = (H - dH) / 2;
  return {
    x: W - (lm.x * dW + ox),  // mirrored
    y: lm.y * dH + oy,
  };
}
```

---

## Rotation Gauge

A horizontal bar below the detected face shows live head rotation:

| Color | Meaning |
|---|---|
| 🔴 Red | Not moving enough — "Turn more" |
| 🟡 Amber | Partially there — "Keep going" |
| 🟢 Green | On track — "✓ Good" |

- Yaw computed from nose tip position relative to cheek width (lm 234, 454, 4)
- Target zone band marks the good range (~45–85% of max rotation)
- Degree label updates in real time (e.g. `+42°`)

---

## Environment Checks

Runs before face mapping. All checks auto-pass after 5s if lighting is OK:

| Check | Pass condition |
|---|---|
| Lighting | Brightness 15–248 (sampled from 64×48 canvas) |
| Face detection | MediaPipe landmarks detected |
| Distance | Face height 10–85% of frame |
| Stability | 3 consecutive passing frames |

Voice guides the user through any failing check. A **Skip** button jumps straight to an estimated results report.

---

## Voice

**Primary:** Gemini 2.5 Flash TTS — paste API key on home screen  
**Voice:** `Aoede` (feminine) — alternatives: `Kore`, `Leda`, `Zephyr`  
**Fallback:** Browser Web Speech API with priority:  
`Google UK English Female → Samantha → Karen → Victoria → Moira`

Voice fires at:
- Environment check entry & each failing check
- Mapping phase milestones
- Each exercise cue in the script
- Results summary

---

## Tech Stack

| | |
|---|---|
| Runtime | Vanilla JS, no build step |
| Face tracking | `@mediapipe/face_mesh` via jsDelivr CDN |
| Camera | `navigator.mediaDevices.getUserMedia` |
| Canvas | HTML5 2D Canvas, z-indexed above `<video>` |
| Voice | Gemini 2.5 Flash TTS API + Web Speech API fallback |
| Fonts | Inter + Space Grotesk (Google Fonts) |
| Styling | Plain CSS, glass-morphism, teal `#14b8a6` accent |

---

## Key Files

| File | Purpose |
|---|---|
| `moveflow-scan.html` | Stable reference version |
| `moveflow-scan-v2.html` | Active development version |

---

## Running locally

```bash
cd "/path/to/Claude code"
python3 -m http.server 8081
# open http://localhost:8081/moveflow-scan-v2.html
```

Camera access requires HTTPS or `localhost`.

---

## Known limitations

- MediaPipe WASM model takes 3–5s to load on first run (auto-pass handles this)
- Gemini TTS requires a valid `AIza…` API key with Generative Language API enabled
- Rotation gauge yaw is an approximation — not a clinical measurement
