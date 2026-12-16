/**
 * Neural TTS engine — wraps Kokoro-82M (Apache-2.0, free, on-device) and plays
 * through the Web Audio API so the coach sounds natural instead of robotic.
 *
 * Two-tier strategy to hide neural-inference latency:
 *   1. PRE-CACHE the fixed cue vocabulary ("Turn left", "Right", "Center",
 *      "Good", "Well done", "Three"…) into AudioBuffers at warm-up time.
 *      Time-critical per-rep directions then play INSTANTLY from cache.
 *   2. Synthesize dynamic phrases (exercise names, "5 reps to go") on demand.
 *
 * Everything stays client-side — no API keys, no network beyond the one-time
 * model download from the HuggingFace CDN. If the model fails to load (or the
 * browser can't run it), callers fall back to the Web Speech API.
 */

const MODEL_ID = 'onnx-community/Kokoro-82M-v1.0-ONNX';
const VOICE = 'af_heart';          // warm female coach voice (grade A)
const SPEED = 1.1;                  // slightly brisk, energetic

// Phrases worth pre-synthesizing so directional cues fire with zero lag.
export const PREWARM_PHRASES = [
  // Directions (the heart of the request)
  'Left', 'Right', 'Center',
  'Turn left', 'Turn right',
  'Now left', 'Now right',
  'Lunge left', 'Lunge right',
  'Step left', 'Step right',
  'Twist left', 'Twist right',
  'Around left', 'Around right',
  'Left knee', 'Right knee',
  'Up', 'Down', 'Out', 'In',
  'Forward', 'Reverse', 'Around',
  'Arch your back', 'Round your spine',
  // Per-rep encouragement
  'Good', 'Nice', 'Strong', 'Keep going',
  'Well done', 'Excellent', 'Nailed it', 'Nice rep',
  // Countdowns + milestones
  'Three', 'Two', 'One', 'Go!',
  'Halfway there!', 'Almost there!', 'Last one!', 'Two more!',
];

let tts = null;                     // KokoroTTS instance
let audioCtx = null;                // shared Web Audio context
let loadPromise = null;             // de-dupe concurrent init() calls
let status = 'idle';                // 'idle' | 'loading' | 'ready' | 'error'
let currentSource = null;           // the AudioBufferSourceNode playing now
let speakingListener = null;        // cb(bool) — drives the orb "speaking" state

const bufferCache = new Map();      // text → AudioBuffer

/** Subscribe to speaking start/stop so UI (orb) can animate. */
export function setSpeakingListener(cb) {
  speakingListener = cb;
}
function emitSpeaking(v) {
  try { speakingListener?.(v); } catch {/* */}
}

function getCtx() {
  if (!audioCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    audioCtx = new AC();
  }
  return audioCtx;
}

/** Resume the AudioContext from inside a user gesture (autoplay policy). */
export function unlockAudio() {
  try {
    const ctx = getCtx();
    if (ctx.state === 'suspended') ctx.resume();
  } catch {/* */}
}

export function getStatus() {
  return status;
}

/**
 * Load the model. Safe to call repeatedly — only loads once.
 * @param {(p:{progress?:number,status?:string,file?:string})=>void} [onProgress]
 */
export function initKokoro(onProgress) {
  if (loadPromise) return loadPromise;
  status = 'loading';
  loadPromise = (async () => {
    try {
      const { KokoroTTS } = await import('kokoro-js');
      tts = await KokoroTTS.from_pretrained(MODEL_ID, {
        dtype: 'q8',                // 8-bit quantized: ~90MB, good quality/speed
        device: 'wasm',            // broadest browser support
        progress_callback: onProgress,
      });
      status = 'ready';
      return true;
    } catch (err) {
      console.warn('[kokoro] model load failed, will fall back to Web Speech:', err?.message || err);
      status = 'error';
      return false;
    }
  })();
  return loadPromise;
}

/** Convert Kokoro's RawAudio (Float32 PCM + sample rate) into an AudioBuffer. */
function toAudioBuffer(raw) {
  const ctx = getCtx();
  const data = raw.audio;                       // Float32Array, mono
  const buf = ctx.createBuffer(1, data.length, raw.sampling_rate);
  buf.copyToChannel(data, 0);
  return buf;
}

async function synthesize(text) {
  if (!tts) return null;
  const raw = await tts.generate(text, { voice: VOICE, speed: SPEED });
  return toAudioBuffer(raw);
}

/** Synthesize + cache the prewarm vocabulary in the background. */
export async function prewarm(phrases = PREWARM_PHRASES) {
  if (status !== 'ready') return;
  for (const phrase of phrases) {
    if (bufferCache.has(phrase)) continue;
    try {
      const buf = await synthesize(phrase);
      if (buf) bufferCache.set(phrase, buf);
    } catch {/* skip on error */}
    // Yield so we never block the UI thread for long.
    await new Promise((r) => setTimeout(r, 0));
  }
}

function stopCurrent() {
  if (currentSource) {
    try { currentSource.onended = null; currentSource.stop(); } catch {/* */}
    currentSource = null;
    emitSpeaking(false);
  }
}

function playBuffer(buf, { interrupt = false } = {}) {
  const ctx = getCtx();
  if (ctx.state === 'suspended') ctx.resume();
  if (interrupt) stopCurrent();
  const src = ctx.createBufferSource();
  src.buffer = buf;
  src.connect(ctx.destination);
  currentSource = src;
  emitSpeaking(true);
  src.onended = () => {
    if (currentSource === src) { currentSource = null; emitSpeaking(false); }
  };
  src.start();
}

/**
 * Speak text with the neural voice.
 * Returns true if the neural engine handled it, false if the caller should
 * fall back to Web Speech (model not ready / synthesis failed).
 */
export async function speakNeural(text, opts = {}) {
  if (status !== 'ready' || !text) return false;
  try {
    // Cached cue → instant playback (the per-rep direction path).
    const cached = bufferCache.get(text);
    if (cached) { playBuffer(cached, opts); return true; }

    // Dynamic phrase → synthesize, cache, play.
    const buf = await synthesize(text);
    if (!buf) return false;
    if (bufferCache.size < 200) bufferCache.set(text, buf);  // bound the cache
    playBuffer(buf, opts);
    return true;
  } catch (err) {
    console.warn('[kokoro] speak failed:', err?.message || err);
    return false;
  }
}

export function cancelNeural() {
  stopCurrent();
}
