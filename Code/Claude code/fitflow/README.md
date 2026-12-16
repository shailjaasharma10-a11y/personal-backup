# FitFlow

A voice-first, camera-driven workout coach built with React + Vite. Tap the Siri orb, tell it what hurts, and FitFlow picks an exercise for you, counts your reps with on-device pose detection, and narrates the whole session like a real trainer.

![tech](https://img.shields.io/badge/React-19-61DAFB) ![tech](https://img.shields.io/badge/Vite-8-646CFF) ![tech](https://img.shields.io/badge/TensorFlow.js-MoveNet-FF6F00) ![tech](https://img.shields.io/badge/Voice-WebSpeech-30D158)

---

## Why it exists

Most fitness apps make you look at a screen for the whole session. FitFlow flips that: the camera watches you, the voice coach talks to you. You barely need to look at the phone — the assistant tells you where to turn, counts reps, gives milestone cues ("almost there!", "last one!"), and responds to natural-language symptom queries like *"I have neck pain"* by jumping you to the most relevant exercise.

## Highlights

| Feature | Where it lives |
|---|---|
| Siri-style animated voice orb (idle / active / speaking) | `src/components/ui/SiriOrb.jsx` |
| Wake-word recognition + 6-sec active conversation window | `src/hooks/useVoiceAssistant.js` |
| Symptom → exercise recommendation (neck/back/hip/shoulder/…) | `src/components/screens/LiveWorkout.jsx` |
| MoveNet pose detection w/ projected-keypoint skeleton overlay | `src/hooks/usePoseDetection.js`, `LiveWorkout.jsx` |
| Per-exercise voice-guided step pacer ("Left… Center… Right…") | `src/hooks/useGuidedSteps.js` |
| Real rep counting + form scoring from keypoint geometry | `src/utils/poseValidation.js` |
| Encouragement cues at halfway / 80% / 2 left / 1 left | `LiveWorkout.jsx` |

## Quickstart

```bash
cd fitflow
npm install
npm run dev      # http://localhost:5173
npm run build    # production bundle in dist/
npm run lint     # eslint
```

The first time you load the app, your browser will ask for **camera** and **microphone** access. Both are required for the full experience (camera for pose tracking, mic for voice commands). Speech synthesis (TTS) works without permission prompts but needs a user gesture before the first utterance — clicking "Start Workout" provides that gesture.

## How to use it

1. Pick a fitness level → choose a workout (Yoga, Cardio, or Mobility).
2. Tap **Start Workout**. The coach greets you and starts listening.
3. To get a recommendation, say **"hey coach"** (or tap the orb) and then describe what you want:
   - *"I have neck pain"* → jumps to **Neck Rotation**
   - *"my back hurts"* → jumps to **Cat-Cow Flow**
   - *"tight hips"* → jumps to **Hip Circles** or **Lateral Lunge**
   - *"I want cardio"* / *"warm me up"* / *"help me relax"* → matches the right exercise
4. During an exercise, just say commands like **"skip"**, **"status"**, **"repeat"**, **"end"**, **"mute"**.

If you say nothing, the coach still counts your reps, calls out direction ("left", "right"), and fires encouragement at milestones.

## Tech stack

- **React 19** + **Vite 8** for the app shell and dev server
- **Zustand** for global state (screen routing, workout config, totals)
- **Framer Motion** for the orb, countdown, and transition animations
- **@tensorflow-models/pose-detection** running **MoveNet** in the browser via TF.js
- **Web Speech API** — `SpeechSynthesis` for TTS, `SpeechRecognition` for STT
- No backend — every model and decision runs client-side

## Project layout

```
fitflow/
├── src/
│   ├── App.jsx                 # screen router
│   ├── main.jsx                # entry
│   ├── store/workoutStore.js   # zustand store (screen, workoutType, totals)
│   ├── hooks/
│   │   ├── useVoiceAssistant.js  # TTS + STT + wake-word state machine
│   │   ├── usePoseDetection.js   # TF.js MoveNet loader
│   │   ├── useGuidedSteps.js     # per-exercise voice pacer
│   │   ├── useCamera.js          # getUserMedia helper
│   │   └── useOrientation.js     # portrait/landscape detection
│   ├── components/
│   │   ├── screens/
│   │   │   ├── Onboarding.jsx      # fitness-level picker
│   │   │   ├── WorkoutSelect.jsx   # pick yoga/cardio/mobility
│   │   │   ├── CameraSetup.jsx     # camera permission gate
│   │   │   ├── LiveWorkout.jsx     # the main coaching screen
│   │   │   └── Results.jsx         # post-workout summary
│   │   ├── ui/                     # SiriOrb, BodyMap, ExerciseDemo, …
│   │   └── common/                 # Button, Card, MetricCard, Badge
│   ├── utils/
│   │   ├── tokens.js             # design tokens + workoutData (exercises)
│   │   └── poseValidation.js     # exercise-specific rep trackers
│   └── styles/globals.css        # CSS variables, app shell, safe-area
├── package.json
└── vite.config.js
```

## Browser support

| Feature | Chrome / Edge | Safari (iOS + macOS) | Firefox |
|---|---|---|---|
| Pose detection | ✅ | ✅ | ✅ |
| Speech synthesis (TTS) | ✅ | ✅ (needs user gesture) | ✅ |
| Speech recognition (STT) | ✅ (`webkitSpeechRecognition`) | ✅ iOS 14.5+ | ❌ |
| Wake-word listening | ✅ | ✅ | ❌ |

If STT is unavailable, the UI gracefully degrades — buttons for skip/end/mute remain, the orb still narrates phase changes.

## Further reading

- [ARCHITECTURE.md](ARCHITECTURE.md) — component tree, data flow, state model
- [VOICE.md](VOICE.md) — wake words, command grammar, symptom mapping, TTS unlock gotchas
- [POSE_DETECTION.md](POSE_DETECTION.md) — MoveNet pipeline, `object-fit: cover` keypoint projection, rep validation

## License

Personal / educational use.
