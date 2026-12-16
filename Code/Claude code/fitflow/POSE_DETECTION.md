# Pose Detection

How FitFlow turns a camera feed into rep counts, form scores, and an aligned skeleton overlay.

## The pipeline

```
getUserMedia() ──► <video ref={videoRef}>
                          │
                          ▼
        usePoseDetection().estimatePose(video)
                          │
                          ▼
              keypoints: KeyPoint[17]   ◄── MoveNet output
                          │
        ┌─────────────────┼─────────────────────────┐
        ▼                 ▼                         ▼
   drawFrame()      tracker.update(kp)       getPositionFeedback()
   (skeleton)       (rep detection)           (UX hints)
```

Frame rate is bounded by `requestAnimationFrame`; in practice MoveNet Lightning runs comfortably at 30+ fps in-browser on a mid-range device.

## MoveNet keypoints

MoveNet returns 17 keypoints. Indices used by FitFlow:

```
 0: nose
 5,6: shoulders          (L, R)
 7,8: elbows
 9,10: wrists
11,12: hips
13,14: knees
15,16: ankles
```

`PAIRS` in `LiveWorkout.jsx` defines the skeleton connections:

```js
const PAIRS = [
  [5,7],[7,9],[6,8],[8,10],   // arms
  [5,6],                       // shoulder line
  [5,11],[6,12],[11,12],       // torso + hip line
  [11,13],[13,15],[12,14],[14,16],  // legs
];
```

## The coordinate-space problem

This was the bug that made earlier versions ship a "ghost skeleton" floating off the body. Three coordinate systems are in play:

1. **Video intrinsic pixels** — `video.videoWidth × video.videoHeight` (e.g. 1280×720). MoveNet returns keypoints in this space.
2. **Displayed CSS pixels** — what the user sees on-screen (e.g. 400×600 on a phone).
3. **Canvas drawing buffer** — what `ctx.fillRect` writes to.

The old code set `canvas.width = video.videoWidth` and drew keypoints directly. The browser then *stretched* the canvas to fit the CSS box, but `<video>` was using `object-fit: cover` which **crops** (not stretches). Two different transforms → misalignment.

## The fix: project through `object-fit: cover`

```js
// 1. Make the canvas buffer match the displayed CSS size (1:1 with what we see)
const rect = canvas.getBoundingClientRect();
const cw = Math.round(rect.width);
const ch = Math.round(rect.height);
canvas.width = cw;
canvas.height = ch;

// 2. Compute the same cover transform the <video> applies
const scale = Math.max(cw / vw, ch / vh);     // fill — never letterbox
const offX  = (vw * scale - cw) / 2;           // pixels cropped on each side
const offY  = (vh * scale - ch) / 2;           // pixels cropped top/bottom

// 3. Project every keypoint
const projX = (x) => x * scale - offX;
const projY = (y) => y * scale - offY;
```

Then draw using `projX(kp.x), projY(kp.y)` instead of `kp.x, kp.y`.

### Why `Math.max`?

`object-fit: cover` scales the source up until **both** dimensions fill the container, then crops the excess. The scaling factor is whichever ratio is bigger:

- Container 400×600 (aspect 0.67)
- Video 1280×720 (aspect 1.78)
- `cw/vw = 0.3125`, `ch/vh = 0.833`
- `scale = 0.833` → displayed video size 1067×600
- 667 pixels of horizontal video get cropped (333 on each side)

If we used `Math.min` (which is `object-fit: contain`), we'd get letterboxing instead of cropping — the user would see black bars.

### Mirror transform

The `<video>` and `<canvas>` both have `transform: scaleX(-1)` for a natural selfie mirror. We don't undo this in JavaScript — drawing in raw (un-mirrored) keypoint coords yields the correct visual because both elements flip together.

## Drawing the skeleton

`drawFrame(canvas, video, keypoints)` does three passes per frame:

1. **Background glow** — radial gradient centered on the camera box (decorative)
2. **Skeleton connections** — for each pair in `PAIRS`, draw a glow stroke + main stroke, color-coded by body region (`getConnectionColor`)
3. **Keypoints** — for each keypoint above the confidence threshold (0.35), draw a halo + main joint + inner highlight. Hips (11, 12) get extra emphasis since they're the anchor for many rep-detection tracks

All sizing uses `cw` (displayed pixels) so the skeleton scales smoothly with the camera box.

Confidence gates:

- Connections require **both** endpoints above 0.35
- Keypoint dots draw above 0.35
- Inner highlight draws above 0.60 (looks like a glint of light)

## Position feedback (the "step back" prompts)

`getPositionFeedback(keypoints, video)` returns a short instruction when the user is positioned poorly. Examples:

- Nose `x < w * 0.25` → "← Move right"
- Both ankles below threshold → "↑ Step back — feet not visible"
- Shoulder width less than 15% of frame → "↔ Step closer"

This runs every frame; the string is throttled by React's setState equality check.

Important: this function takes the `<video>` (not the canvas) so that the comparisons use **video intrinsic pixels** to match keypoint coords.

## Visibility score

`calcVisibilityScore(keypoints)` returns 0–100 based on how many of the 10 main body landmarks (shoulders, elbows, hips, knees, ankles) are visible above 0.4 confidence. Displayed in the green/orange form pill in the top-right of the camera.

## Rep tracking

Per-exercise rep trackers live in `src/utils/poseValidation.js`. Each tracker exposes:

```js
const tracker = createExerciseTracker('Neck Rotation');
const { rep, side, phase, quadrantsHit } = tracker.update(keypoints);
//   rep:           true on the frame where a rep just completed
//   side:          'left' | 'right' | null
//   phase:         tracker-internal phase string (for UI hints)
//   quadrantsHit:  for circle-style exercises
```

Trackers are stateful — they remember the previous frame's hip position, shoulder rotation, or knee angle, and emit `rep: true` when a full oscillation completes.

The tracker is rebuilt whenever the exercise changes:

```js
useEffect(() => {
  trackerRef.current = createExerciseTracker(currentEx.name);
  previousPoseRef.current = null;
}, [exIdx, currentEx.name]);
```

## Per-rep voice feedback

On every `rep: true` frame, `LiveWorkout` calls `speak('Left' | 'Right' | 'Good', { force: true, interrupt: true })`. This is suppressed when the guided-step pacer is already speaking ("Left", "Right" on its own cadence) — otherwise the voices collide.

```js
if (!guidedActive) {
  if (result.side === 'left') speak('Left', …);
  else if (result.side === 'right') speak('Right', …);
  else speak('Good', …);
}
```

## When no pose is detected

If `estimatePose` returns an empty array, the screen shows:

1. A blue ghost silhouette drawn by `drawPositionGuide(canvas, video)`
2. The text overlay "Step back so your full body is visible"
3. `poseScore` set to `null` (form pill hidden)

The silhouette is drawn in CSS-pixel space (same canvas-sizing convention as `drawFrame`) so it sits at the visible center, not the raw video center.

## Camera lifecycle

```js
useEffect(() => {
  const startCamera = async () => {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } },
      audio: false,
    });
    streamRef.current = stream;
    setCameraReady(true);
  };
  startCamera();
  return () => streamRef.current?.getTracks().forEach(t => t.stop());
}, []);
```

The stream is acquired once on mount and torn down on unmount. Because `<motion.div key={...}>` remounts the `<video>` DOM node on every phase change, a second effect re-attaches `srcObject` whenever `phase`/`exIdx` changes:

```js
useEffect(() => {
  if (video.srcObject !== stream) video.srcObject = stream;
  video.play().catch(() => setTimeout(() => video.play().catch(()=>{}), 100));
}, [phase, exIdx, cameraReady]);
```

The 100ms retry handles a race where the video element isn't yet attached to the DOM.

## Detector lifecycle

`usePoseDetection` loads the MoveNet model once per app session. The detector is cached in a ref inside the hook — no reload between exercises or workouts.

The detection loop is in a `useEffect` keyed on `[detector, cameraReady, phase, exIdx]` so it restarts cleanly when any of those change. The `running` flag inside the effect prevents the previous loop's `requestAnimationFrame` callback from continuing after teardown.

## Performance notes

- **Model**: MoveNet Lightning (smaller, faster) — sufficient for full-body tracking at workout distance
- **Frame rate**: capped by `requestAnimationFrame`. On a 60Hz display, we run inference roughly every 2nd frame in practice (~30 fps)
- **Drawing**: each frame redraws the full canvas. With ~12 connections + 17 keypoints per frame, well under 1ms of paint time
- **Canvas resize check**: we only call `canvas.width = …` when the size actually changed, to avoid wiping the buffer mid-frame

## Common failure modes

| Symptom | Likely cause |
|---|---|
| Skeleton drawn but offset from body | Coordinate projection broken — check `cw/ch` come from `getBoundingClientRect`, not `videoWidth` |
| Skeleton missing entirely | `keypoints[i].score < 0.35` — user too far away, lighting too dim |
| "Step closer" never goes away | Shoulder visibility low — `getPositionFeedback` using wrong dimensions |
| Black bars around video | Someone changed `object-fit` from `cover` to `contain` — revert |
| Reps not counting | `trackerRef.current.update` returning `rep: false` — verify the exercise has a tracker in `poseValidation.js` |
| Reps double-counting | Tracker not resetting between sets — check `previousPoseRef.current = null` in advanceToNext |
