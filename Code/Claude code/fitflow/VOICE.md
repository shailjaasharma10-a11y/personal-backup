# Voice System

FitFlow is voice-first. This doc covers how the assistant listens, speaks, and decides what to do.

## The four voice states

The SiriOrb's appearance is driven by these four orthogonal states from `useVoiceAssistant`:

| State | Meaning | Orb visual |
|---|---|---|
| `listening` | Mic is open and `SpeechRecognition` is consuming audio | Mic chip lights up |
| `active` | Wake word was just heard (or orb was tapped). 6-sec window to give a command | Orb glows brighter, rings expand |
| `speaking` | TTS is playing right now (`onstart` → `onend`) | Orb pulses outward |
| `idle` | None of the above — ambient | Orb shimmers slowly |

`orbState = active ? 'active' : speaking ? 'speaking' : 'idle'`.

## The wake-word state machine

```
   ┌─────────────────────────────────────────────────┐
   │                  always listening               │
   │                                                 │
   │   transcript → WAKE_RE?  ───► enterActive()     │
   │                                  │              │
   │                                  ▼              │
   │                          active window (6s)     │
   │                                  │              │
   │            ┌─────────────────────┼──────────┐   │
   │            ▼                     ▼          ▼   │
   │       command parsed         silence     timeout│
   │            │                     │          │   │
   │            ▼                     ▼          ▼   │
   │         execute            stay listening  exit │
   │            │                                    │
   │            └────► exitActive() ────────────────►│
   │                                                 │
   └─────────────────────────────────────────────────┘
```

`WAKE_RE = /\b(hey coach|ok coach|hi coach|hey fitness|hey fitflow|coach)\b/i`

If the wake phrase appears in the **same** utterance as a command (e.g. *"hey coach skip"*), the wake phrase is stripped and the remainder is parsed immediately.

Tapping the orb is equivalent to firing the wake word — it calls `enterActive()` directly and gives you the same 6-second window.

## Command grammar

`parseCommand(transcript)` returns a string (or `null`) for each recognized utterance. The full grammar:

### Symptom recommendations *(checked first so they win over generic keywords)*

| Phrase examples | Returns |
|---|---|
| "neck pain", "stiff neck", "my neck hurts" | `recommend:neck` |
| "back pain", "lower back hurts", "sore back" | `recommend:back` |
| "tight hips", "hip pain" | `recommend:hip` |
| "shoulder pain", "tight shoulders" | `recommend:shoulder` |
| "ankle pain", "sore feet" | `recommend:ankle` |
| "knee pain" | `recommend:knee` |
| "work my core", "tight abs" | `recommend:core` |
| "stretch", "warm up", "loosen up", "mobility" | `recommend:mobility` |
| "cardio", "burn calories", "wake me up" | `recommend:cardio` |
| "relax", "calm me down", "wind down", "yoga" | `recommend:relax` |

### Control commands

| Phrase examples | Returns | Effect |
|---|---|---|
| "skip", "next", "next exercise", "move on" | `skip` | Advances to the next exercise's `getReady` phase |
| "previous", "go back", "last one" | `previous` | Goes back one exercise (no-op on first) |
| "pause", "wait", "hold on" | `pause` | Freezes the active timer + suppresses rep counting + stops the guided pacer |
| "resume", "continue", "keep going" | `resume` | Picks back up from wherever the countdown/hold left off |
| "end workout", "I'm done", "quit" | `end` | Ends the session, jumps to Results |
| "start", "begin", "let's go" | `start` | Same as `skip` (advances forward) |
| "mute", "quiet", "shut up" | `mute` | Toggles TTS off |
| "unmute", "coach on" | `unmute` | Toggles TTS on (only if currently off) |
| "repeat", "say again" | `repeat` | Re-speaks the current exercise name + instruction |
| "how many", "where am I", "status" | `status` | Speaks rep/time progress; prefixed with "Paused." when paused |
| "help", "what can I say" | `help` | Speaks the example phrases |

## Symptom → exercise mapping

When `recommend:<symptom>` fires, `handleRecommend` in `LiveWorkout.jsx` looks up the symptom in `SYMPTOM_MAP` and walks the priority list, picking the first exercise that exists in the **current workout**.

```js
const SYMPTOM_MAP = {
  neck:     ['Neck Rotation', 'Shoulder Rolls', 'Cat-Cow Flow', 'Thoracic Rotation'],
  back:     ['Cat-Cow Flow', 'Thoracic Rotation', "Child's Pose", 'Standing Twist'],
  hip:      ['Hip Circles', 'Lateral Lunge', 'Warrior I'],
  shoulder: ['Shoulder Rolls', 'Arm Circles', 'Thoracic Rotation', 'Downward Dog'],
  ankle:    ['Ankle Circles', 'Standing Balance'],
  knee:     ['Standing Balance', 'Lateral Lunge'],
  core:     ['Cat-Cow Flow', 'Standing Twist', 'Mountain Pose'],
  mobility: ['Hip Circles', 'Shoulder Rolls', 'Cat-Cow Flow', 'Thoracic Rotation', 'Ankle Circles'],
  cardio:   ['Jumping Jacks', 'High Knees', 'Butt Kicks', 'March in Place'],
  relax:    ["Child's Pose", 'Mountain Pose', 'Forward Fold', 'Downward Dog'],
};
```

If nothing in the priority list matches the current workout, the coach speaks a cross-workout suggestion: *"This routine doesn't include exercises for your neck. Try the Mobility workout — it has Neck Rotation."*

When a match is found, `jumpToExercise` clears any running timer, sets `exIdx` to the target, resets `repCount`, transitions to the `getReady` phase, and speaks: *"Got it — let's do Neck Rotation for your neck. Get ready."*

## Spoken cues during an exercise

Several systems narrate the workout in parallel. Roughly ordered by how often they fire:

| Trigger | Cue |
|---|---|
| Each detected rep | *(randomized direction)* — see "Directional guidance" below |
| Guided pacer tick (per-exercise cadence) | "Left", "Center", "Right", "Up", "Down", "Arch your back", etc. |
| Halfway through reps | *(randomized)* "Halfway there!" / "Nice work — halfway!" / "Keep going, halfway done!" |
| ~80% through reps | *(randomized)* "Almost there!" / "You've got this!" / "Push through!" |
| 2 reps remaining | "Two more!" |
| 1 rep remaining | "Last one!" |
| Hold timer at 3 / 2 / 1 | "Three" / "Two" / "One" |
| Get-ready countdown | "Three" / "Two" / "One" |
| Phase enters `getReady` | "Next up: \<name>. \<instruction>. Get ready." |
| Phase enters `exercising` | "Go! \<N> reps." or "Go! Hold for \<N> seconds." |
| Phase enters `rest` | "Great work. Rest 10 seconds. Next up, …" |
| Phase enters `done` | "Workout complete! Amazing job." |
| Pause command | "Paused. Say 'resume' when you're ready." |
| Resume command | "Resuming." |
| Previous on first exercise | "That's the first exercise." |

The voice cues are intentionally varied so the experience doesn't feel like a robot — `pick(arr)` selects randomly each time.

## Directional guidance

Directional cues come from two sources running in parallel; the per-rep one is suppressed when the pacer is active to avoid the two voices stepping on each other.

### 1. Per-rep direction (driven by the pose tracker)

Inside the detection loop in `LiveWorkout.jsx`, when `tracker.update(kp)` returns `{ rep: true, side }`, the coach speaks a randomized phrase from one of three pools based on `result.side`:

| `side` | Pool | When it fires |
|---|---|---|
| `'left'` | `Left` · `Now left` · `Turn left` · `Good — left` | Asymmetric moves whose tracker reports a side (Neck Rotation, Hip Circles, Arm Circles, Lateral Lunge, Torso Twist) |
| `'right'` | `Right` · `Now right` · `Turn right` · `Good — right` | Same as above on the other side |
| `null` | `Good` · `Nice` · `Keep going` · `Strong` | Symmetric moves (Jumping Jacks, Shoulder Rolls, Cat-Cow, Ankle Circles) — no side info to call out |

Each call uses `{ force: true, interrupt: true }` so it cuts in cleanly on top of any background TTS.

### 2. Cadenced guided pacer (`useGuidedSteps`)

For rep-based exercises with a clear rhythm, `useGuidedSteps` ticks at a fixed interval and reads from a per-exercise script. Examples from `src/hooks/useGuidedSteps.js`:

| Exercise | Cadence | Script |
|---|---|---|
| Neck Rotation | 2200 ms | `Left → Center → Right → Center` |
| Thoracic / Twist | 1800 ms | `Twist left → Twist right` |
| Lateral Lunge | 2400 ms | `Lunge left → Center → Lunge right → Center` |
| Hip Circles | 2200 ms | `Around left → Around right` |
| Arm Circles | 2000 ms | `Forward → Reverse` |
| Shoulder Rolls | 1500 ms | `Up → Down` |
| Jumping Jacks | 800 ms | `Out → In` |
| Cat-Cow | 2000 ms | `Arch your back → Round your spine` |
| Ankle Circles | 1800 ms | `Around` (single tick) |
| High Knees | 700 ms | `Left knee → Right knee` |
| Butt Kicks | 600 ms | `Left → Right` |
| March | 900 ms | `Left → Right` |

Each tick also exposes `{ currentStep }` to the UI, which is rendered as a pill above the camera ("← Look left", "Twist right →", etc.) — so the user sees the direction even with the sound off.

### Interaction with pause

When `paused` is true:
- `guidedActive` flips to false → the pacer's interval stops
- The per-rep tracker block early-returns on `pausedRef.current` → no rep counting and no direction cues
- The countdown / hold timers also stop (see the timer effect)

When the user says "resume", everything resumes from where it left off — including the pacer, which restarts at step 0 of the current script.

## TTS autoplay gotchas (and how we fix them)

Browser autoplay policy blocks `SpeechSynthesis.speak()` until the page has received a user gesture. iOS Safari is especially strict — even a single failed `speak()` call can lock further speech for the session.

**`useVoiceAssistant` handles this in three layers:**

1. **Pre-priming.** Listeners on `pointerdown`/`keydown`/`touchstart` fire a silent `SpeechSynthesisUtterance` (volume 0) on the first interaction. After that, `primedRef.current = true`.

2. **Inside-the-click speak.** `toggleTts()` doesn't just flip a flag — when turning TTS *on*, it calls `synth.speak()` synchronously inside the click handler so the browser counts the speech as user-initiated. Same trick for `speakNow()`.

3. **Defensive resume.** Chrome has a bug where `speechSynthesis` enters a `paused` state on its own. Every `speak()` checks `synth.paused` and calls `synth.resume()` if needed.

If the user *still* can't hear anything, it's almost always either: (a) system volume is muted, (b) the page never received a user gesture before the first `speak()` call, or (c) iOS silent-mode switch on the device side.

## Voice selection

`useVoiceAssistant` picks the best available US English voice in this order:

1. en-US voice whose name matches `/Samantha|Google|Natural|Alex/`
2. Any en-US voice
3. Any en-* voice
4. Browser default

The voices list loads asynchronously, so `voicesRef.current` is hydrated via the `voiceschanged` event.

## Repeat-suppression

`lastSpokenRef.current` tracks the most recent utterance. By default, an exact-repeat call to `speak()` is a no-op. This prevents stuttering when the same phase-change effect fires twice in quick succession. Use `{ force: true }` to bypass this (e.g. the per-rep "Left"/"Right" calls).

## Interruption

`speak(text, { interrupt: true })` calls `synth.cancel()` first, which stops whatever's currently playing. Used for high-priority cues like phase changes and recommendation acknowledgments.

## Adding a new command

1. In `parseCommand` (in `useVoiceAssistant.js`), add a regex branch that returns your command string. Put it above any branch that might match the same words.
2. In `LiveWorkout.jsx`'s `onCommand` handler, add an `else if (cmd === 'yourCommand')` branch.

## Adding a new symptom

1. In `parseCommand`, add a regex for the symptom phrases, returning `recommend:<key>`.
2. In `handleRecommend`'s `SYMPTOM_MAP`, add `<key>: { picks: ['Exercise A', 'Exercise B'], reason: 'short label' }`.

That's it — the routing through `jumpToExercise` is symptom-agnostic.

## STT fallback

If `SpeechRecognition` isn't available (e.g. Firefox), the app degrades gracefully:

- `supported.stt` is `false`
- The "🎙 Off" button is hidden
- All buttons (skip, end, mute, etc.) remain functional
- TTS still narrates the workout
- The SiriOrb still pulses for visual feedback during TTS
