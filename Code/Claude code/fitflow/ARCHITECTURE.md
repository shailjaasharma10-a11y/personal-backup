# Architecture

How FitFlow is wired together — components, state, and the data flow during a live workout.

## High-level shape

FitFlow is a single-page React app with no backend. Everything (model inference, voice, state) runs in the browser.

```
┌──────────────────────────────────────────────────────────┐
│                       App.jsx                            │
│  Routes screens based on workoutStore.currentScreen      │
└──────────────────────────────────────────────────────────┘
                          │
        ┌─────────────────┼──────────────────┬─────────────┐
        ▼                 ▼                  ▼             ▼
   Onboarding       WorkoutSelect      LiveWorkout     Results
   (level)          (yoga/cardio/      (the main      (summary)
                     mobility)          coaching UI)
```

`LiveWorkout` is the centre of gravity — about 90% of the interesting code lives there or in its hooks.

## State model

Global state lives in **Zustand** at `src/store/workoutStore.js`. It's intentionally tiny:

```js
{
  currentScreen,   // 'onboarding' | 'workoutSelect' | 'workout' | 'results'
  fitnessLevel,    // 'beginner' | 'intermediate' | 'advanced' | 'elite'
  workoutType,     // 'yoga' | 'cardio' | 'mobility'
  reps,            // running total across the session
  formScore,       // last form score (0-100)
  isRunning,       // workout in progress
  duration,        // ms elapsed
  feedback,        // last feedback string
}
```

Everything else (`exIdx`, `phase`, `countdown`, `repCount`, `holdLeft`, `trackerState`, voice state) is **local component state** inside `LiveWorkout`. This is deliberate — those values change every frame and don't need to be shared.

## LiveWorkout phase machine

The screen runs a tiny state machine:

```
                  ┌─────────────┐
        ┌────────►│  getReady   │  (3s countdown, spoken "Three… Two… One…")
        │         └──────┬──────┘
        │                ▼
        │         ┌─────────────┐
        │         │ exercising  │  (reps tracker OR hold timer)
        │         └──────┬──────┘
        │                ▼
        │         ┌─────────────┐
        │         │    rest     │  (10s, "next up: …")
        │         └──────┬──────┘
        │                ▼
        │         (advanceToNext)
        │                │
        └────────────────┘
                         │
                         ▼  (after last exercise)
                  ┌─────────────┐
                  │    done     │ → setScreen('results')
                  └─────────────┘
```

Phase transitions are driven by `setInterval` timers (countdown, hold, rest) and by the per-exercise rep tracker firing a "completed all reps" event.

## Hook responsibilities

| Hook | Responsibility |
|---|---|
| `useVoiceAssistant` | Owns Web Speech APIs. Handles TTS unlock, wake-word recognition, the active-conversation window, command parsing, and exposes `{ speak, speakNow, transcript, active, speaking, listening, … }`. |
| `usePoseDetection` | Loads the TF.js MoveNet model once on mount and exposes `{ detector, estimatePose(video) }`. |
| `useGuidedSteps` | Per-exercise rhythmic pacer ("Left / Center / Right / Center" at 2200ms cadence). Looks up the cadence by exercise name. |
| `useCamera` | Thin wrapper around `getUserMedia` for screens that just need to preview the camera. |
| `useOrientation` | Reports `{ isPhone, isLandscape }` for grid layout decisions. |

## Data flow during one rep

```
Camera frame (60fps)
    │
    ▼
videoRef.current ──► usePoseDetection.estimatePose(video)
                         │
                         ▼
                    keypoints[17]  (MoveNet output)
                         │
        ┌────────────────┼───────────────────────────────┐
        ▼                ▼                               ▼
   drawFrame()       trackerRef.current.update(kp)   getPositionFeedback()
   (canvas        ──► returns { rep, side, phase }    │
    skeleton)         │                              setFormFeedback
                      ▼
                  if (result.rep) {
                     setRepCount(r => r + 1)
                     speak('Left' / 'Right')          ◄── unless guidedActive
                     milestoneRef checks fire:
                       halfway? almost? two? one?
                  }
```

The same loop also handles the no-pose case: `drawPositionGuide` renders a ghost silhouette and a "step back" prompt.

## Voice flow

```
Mic stream ──► SpeechRecognition.onresult ──► interim + final transcript
                              │
                              ▼
                    WAKE_RE matches?
                      │            │
                      ▼            ▼
                  enterActive   in active window?
                  (6s timer)        │
                                    ▼
                            parseCommand(text)
                              │
            ┌─────────────────┼─────────────────┐
            ▼                 ▼                 ▼
        'skip' / 'end' …  'recommend:neck' … null (ignored)
            │                 │
            ▼                 ▼
        handleSkip()      handleRecommend('neck')
                              │
                              ▼
                       jumpToExercise('Neck Rotation', spokenIntro)
```

Wake words: `hey coach`, `ok coach`, `hi coach`, `hey fitness`, `hey fitflow`, `coach`. Tapping the SiriOrb manually fires `enterActive()` — a shortcut equivalent to saying the wake word.

## Why refs everywhere?

Several callbacks need to read the *current* `repCount` / `holdLeft` / `handleSkip` without being re-created every render. Recreating `onCommand` would tear down + restart `SpeechRecognition`, which is expensive and would cut off in-flight transcripts. So we store handler functions in refs and read `.current` from inside the stable callback:

```js
const handleSkipRef = useRef(null);
handleSkipRef.current = handleSkip;       // updated every render

const voice = useVoiceAssistant({
  onCommand: (cmd) => {
    if (cmd === 'skip') handleSkipRef.current?.();   // always latest
  },
});
```

Same pattern is used for `repCountRef`, `holdLeftRef`, `handleRecommendRef`, `activeRef`, and `onCommandRef` (inside the hook).

## Coordinate spaces (the part everyone gets wrong)

There are **three** coordinate systems in play during pose drawing. Getting them confused is what made the skeleton drift off the body in earlier versions.

1. **Video intrinsic pixels** — `video.videoWidth × video.videoHeight` (e.g. 1280×720). This is what MoveNet returns keypoints in.
2. **Displayed CSS pixels** — what the user sees. Set by container size, e.g. 400×600 on a phone.
3. **Canvas drawing buffer** — what `ctx.fillRect` operates on. Independent of CSS size.

The fix: set the canvas buffer to displayed CSS px, then project every keypoint through the same `object-fit: cover` transform the `<video>` element applies. See [POSE_DETECTION.md](POSE_DETECTION.md) for the math.

## Why no backend?

Everything fits in the browser:

- MoveNet Lightning is ~6 MB and runs at 30+ fps on a mid-range phone CPU
- Web Speech API ships with the browser — no API keys, no network round-trips
- Workout content is static (in `utils/tokens.js`)
- No accounts, no sync (yet)

This means zero infra cost, instant cold-start after the first model download, and complete privacy — camera frames never leave the device.

## Where to add things

| You want to… | Edit |
|---|---|
| Add a new exercise | `src/utils/tokens.js` (workoutData) + optional rep tracker in `poseValidation.js` |
| Add a voice command | `parseCommand()` in `useVoiceAssistant.js` + handler in `LiveWorkout.jsx` |
| Add a symptom mapping | `SYMPTOM_MAP` in `handleRecommend` (LiveWorkout) + regex in `parseCommand` |
| Change the orb appearance | `src/components/ui/SiriOrb.jsx` |
| Tweak rep cadence cues | `getStepsPlan` in `useGuidedSteps.js` |
| Change the design tokens | `src/utils/tokens.js` + `src/styles/globals.css` |
