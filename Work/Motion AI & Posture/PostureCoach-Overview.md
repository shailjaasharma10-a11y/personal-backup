# Posture Coach — Product & Technical Overview

## What it is

Posture Coach is a PWA (Progressive Web App) that uses the device camera and on-device AI to analyse a user's posture in real time, score it across four body regions, and recommend targeted corrective exercises. It runs entirely in the browser — no app store, no backend required for core functionality.

---

## Tech stack

| Layer | Choice |
|---|---|
| Framework | Next.js 15 (App Router) + React 19 |
| Language | TypeScript |
| Styling | Tailwind CSS v3 |
| AI / pose detection | MediaPipe Pose Landmarker (on-device WASM) |
| Storage | `localStorage` (no account required) |
| Deployment | Netlify (primary) · Vercel · Docker |

---

## User flow

```
First visit
  └─ /onboarding  (height → age → job type)
       └─ /consent
            └─ /  (Home)

Returning visit
  └─ /  (Home)
       ├─ /scan/instructions
       │    └─ /scan/camera  (live MediaPipe capture)
       │         └─ /scan/calculating/[id]
       │              └─ /report/[id]  ──► /exercises/[id]
       ├─ /progress
       ├─ /exercises
       │    ├─ /exercises/[exerciseId]
       │    └─ /exercises/modules
       │         └─ /exercises/modules/[moduleId]
       └─ /settings
```

---

## Pages

| Route | Description |
|---|---|
| `/` | Home — latest score card, quick stats, Quick Modules grid, scan CTA |
| `/onboarding` | 3-step profile setup (height, age group, job type) |
| `/consent` | GDPR-style consent with checkbox gate |
| `/scan/instructions` | Pre-scan tips and environment setup |
| `/scan/camera` | Live camera with MediaPipe skeleton overlay and environment checks |
| `/scan/calculating/[id]` | Scoring spinner; auto-navigates to report |
| `/report/[id]` | Full posture report (score gauge, AI insight, chips, heatmap, diagnostics, exercises) |
| `/progress` | Score trend chart, streak, scan history |
| `/exercises` | Searchable + filterable exercise library |
| `/exercises/[exerciseId]` | Exercise detail — animated guide, steps, sets/reps, "Mark done" |
| `/exercises/modules` | Quick Modules library (all 8 modules) |
| `/exercises/modules/[moduleId]` | Module detail — hero, workout schedule, Start Session |
| `/settings` | Profile, data deletion, consent revocation, voice guidance toggle |

---

## Posture scoring

The scoring engine runs in two locations — the app prefers the server but falls back to the client bundle if the API is unavailable:

```
Camera capture
  └─ POST /api/score  (Netlify Function / server)
       └─ on failure → analyzePose()  (client-side fallback)
```

**Four regions are scored independently then aggregated:**

| Region | What is measured |
|---|---|
| Neck | Forward head angle |
| Shoulders | Rounding / lateral tilt |
| Spine (Thoracic) | Kyphotic curve |
| Hips (Alignment) | Shoulder-hip offset |

**Score bands (applied everywhere):**

| Score | Band | Colour |
|---|---|---|
| ≥ 80 | Optimal | Green `#0F9D58` |
| 50 – 79 | Average | Amber `#F4B400` |
| < 50 | Poor | Red `#BA1A1A` |

This colour split drives the score gauge, body heatmap dots, report issue chips, and per-region diagnostic cards. Issue chips are capped at amber (never red) when the overall score is ≥ 80.

Only landmark coordinates (XYZ + visibility) are transmitted to `/api/score`. Raw video and images never leave the device.

---

## Quick Modules

Eight bite-sized posture routines, each with 3 exercises and a target duration:

| Module | Focus | Duration |
|---|---|---|
| Desk Reset | Seated posture reset | 5 min |
| Neck Relief | Ease tight traps | 4 min |
| Shoulder Unlock | Open rounded shoulders | 6 min |
| Back Release | Mobilize the spine | 5 min |
| Hip Mobility | Loosen hip flexors | 7 min |
| Standing Reset | Realign on your feet | 5 min |
| Glute Activation | Wake up underactive glutes | 6 min |
| Core Brace | Deep core stability | 7 min |

The Home screen surfaces the 4 most relevant modules for the user's job type (desk / field / manual / mixed). All 8 are browsable at `/exercises/modules`.

---

## Responsive layout

The app adapts at Tailwind's `lg` breakpoint (1024 px) with no extra config:

**Mobile / tablet (< 1024 px)**
- Fixed `BottomNav` with three tabs: Home · Progress · Exercises
- Full-width single-column content

**Desktop (≥ 1024 px)**
- Fixed 224 px `SideNav` on the left — same three tabs plus Settings
- `BottomNav` hidden (`lg:hidden`)
- Content area offset by the sidebar, capped at `max-w-4xl`, horizontally centred
- Grids expand: Quick Modules → 4 columns, Exercises → 2 columns, Modules library → 2 columns

---

## Key components

| Component | Purpose |
|---|---|
| `AppHeader` | Sticky top bar — back arrow, centred title, optional right icon |
| `BottomNav` | Mobile tab bar (hidden on desktop) |
| `SideNav` | Desktop sidebar with active-state highlighting |
| `ScoreGauge` | Circular SVG gauge; colour passed in from score band |
| `BodyHeatmap` | SVG body outline with coloured regional dots |
| `ScoreLineChart` | SVG line chart; renders a single dot for one session |
| `ExerciseAnimation` | Animated rounded SVG figure; 17 pose variants driven by CSS keyframes |
| `Chip` | Status chip — good (green) / warning (amber) / bad (red) |
| `RouteGuard` | Redirects unauthenticated / un-onboarded users |

---

## Architecture

```
app/
  layout.tsx              Root layout — SideNav + responsive content wrapper
  page.tsx                Home
  report/[sessionId]/     Full posture report
  scan/                   Camera capture + scoring flow
  exercises/
    modules/              Quick Modules library + detail
  progress/, settings/ …

components/
  ui/
    SideNav.tsx           Desktop sidebar
    BottomNav.tsx         Mobile tab bar
    AppHeader.tsx         Top navigation bar
    Button, Card, Chip, Icon, InsightBanner, DisclaimerBanner …
  ExerciseAnimation.tsx
  ScoreGauge.tsx
  BodyHeatmap.tsx
  ScoreLineChart.tsx

lib/
  types/                  TypeScript types (pose, posture, regions)
  constants/              Scoring thresholds, weights, bands
  data/
    exercises.ts          40+ exercises + buildRecommendations()
    quickModules.ts       8 modules + quickModulesFor(jobType)
    benchmarks.ts         JOB_BASELINE seed for "How You Compare"
  mediapipe/              Pose detector wrapper (Web SDK)
  hooks/                  useCamera, usePoseDetection, useScanFlow, useEnvironmentCheck
  services/               storage (localStorage), scoringService, analytics
  utils/                  Geometry helpers, landmark smoothing, pose analysis

public/
  manifest.json           PWA manifest
  sw.js                   Service worker (offline shell)
  models/                 MediaPipe pose model (~9 MB, gitignored)
```

---

## Running locally

```powershell
# 1. Install dependencies
npm install

# 2. Download the MediaPipe model (~9 MB)
curl -L -o public/models/pose_landmarker_full.task `
  https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_full/float16/latest/pose_landmarker_full.task

# 3. Start dev server
node node_modules/next/dist/bin/next dev
# → http://localhost:3000
```

Camera and MediaPipe require **HTTPS or localhost**. Allow camera permission when prompted.

---

## Deployment

### Netlify (recommended)
1. Push to GitHub / GitLab / Bitbucket
2. Netlify → **Add new site → Import from Git**
3. Build command: `npm run build` · Publish directory: `.next`
4. Deploy — live at `https://<your-site>.netlify.app`

`netlify.toml` sets the COEP/COOP headers required by MediaPipe's WASM backend and long-caches the pose model.

### Vercel
```bash
npx vercel deploy --prod
```

### Docker
```bash
docker build -t posture-coach .
docker run -p 3000:3000 posture-coach
```

---

## Phase 2 roadmap

- **Scoring microservice** — replace `/api/score` with a Python/Node service that owns category benchmarks (age × job × height) and admin-configurable thresholds
- **Analytics** — wire `lib/services/analytics.ts` to Segment / Amplitude / Mixpanel
- **Exercise media** — replace animated SVG figures with real video/GIF assets from a CMS
- **Web Push notifications** — subscription flow + VAPID keys
- **Auth + cloud sync** — migrate `localStorage` to an authenticated backend store
- **Error monitoring** — Sentry / Datadog hooked into `app/error.tsx`
