import { useEffect, useRef, useState, useCallback } from 'react';
import {
  initKokoro, prewarm, speakNeural, cancelNeural, unlockAudio,
  setSpeakingListener, getStatus,
} from '../utils/kokoroEngine';

/**
 * Voice assistant. Speech OUT uses a neural TTS model (Kokoro-82M, on-device)
 * for a natural coach voice, falling back to the browser's Web Speech API while
 * the model loads or if it can't run. Speech IN uses SpeechRecognition for
 * wake-word + command parsing.
 */
export function useVoiceAssistant({ onCommand } = {}) {
  const [ttsEnabled, setTtsEnabled] = useState(true);
  const [listening, setListening] = useState(false);
  const [supported, setSupported] = useState({ tts: false, stt: false });
  const [transcript, setTranscript] = useState('');     // live partial transcript
  const [active, setActive] = useState(false);          // wake-word activated, in conversation
  const [speaking, setSpeaking] = useState(false);      // TTS currently playing
  const [voiceModel, setVoiceModel] = useState('idle'); // neural model status
  const [modelProgress, setModelProgress] = useState(0);// 0-100 download progress
  const recognitionRef = useRef(null);
  const onCommandRef = useRef(onCommand);
  const lastSpokenRef = useRef('');
  const voicesRef = useRef([]);
  const primedRef = useRef(false);
  const activeTimerRef = useRef(null);
  const ttsEnabledRef = useRef(true);

  useEffect(() => { onCommandRef.current = onCommand; }, [onCommand]);
  useEffect(() => { ttsEnabledRef.current = ttsEnabled; }, [ttsEnabled]);

  // ── Neural voice model: load once, prewarm the cue vocabulary ──────
  useEffect(() => {
    let cancelled = false;
    // The engine reports playback start/stop so the orb can animate for
    // neural speech too (Web Speech drives `speaking` via utterance events).
    setSpeakingListener((v) => { if (!cancelled) setSpeaking(v); });
    setVoiceModel('loading');
    initKokoro((p) => {
      // transformers.js fires per-file progress events while downloading.
      if (cancelled || !p) return;
      if (typeof p.progress === 'number') setModelProgress(Math.round(p.progress));
    }).then((ok) => {
      if (cancelled) return;
      if (ok) {
        setVoiceModel('ready');
        setModelProgress(100);
        prewarm();              // background-cache directional cues
      } else {
        setVoiceModel('error'); // Web Speech fallback stays active
      }
    });
    return () => { cancelled = true; setSpeakingListener(null); };
  }, []);

  // Detect support + warm up the voices list (it loads asynchronously in Chrome/Safari)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const ttsOk = 'speechSynthesis' in window;
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    setSupported({ tts: ttsOk, stt: !!SR });
    if (!ttsOk) return;

    const loadVoices = () => {
      voicesRef.current = window.speechSynthesis.getVoices() || [];
    };
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;

    // Prime speechSynthesis on the FIRST user gesture so subsequent .speak() calls
    // aren't blocked by autoplay policy (Safari/iOS especially).
    const prime = () => {
      if (primedRef.current) return;
      try {
        const u = new SpeechSynthesisUtterance('');
        u.volume = 0;
        window.speechSynthesis.speak(u);
        primedRef.current = true;
      } catch {/* */}
      window.removeEventListener('pointerdown', prime);
      window.removeEventListener('keydown', prime);
      window.removeEventListener('touchstart', prime);
    };
    window.addEventListener('pointerdown', prime, { once: false });
    window.addEventListener('keydown', prime, { once: false });
    window.addEventListener('touchstart', prime, { once: false });

    return () => {
      window.removeEventListener('pointerdown', prime);
      window.removeEventListener('keydown', prime);
      window.removeEventListener('touchstart', prime);
      try { window.speechSynthesis.onvoiceschanged = null; } catch {/* */}
    };
  }, []);

  // Web Speech fallback path — used until the neural model is ready, or if it errors.
  const speakWebSpeech = useCallback((text, opts = {}) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      const synth = window.speechSynthesis;
      if (synth.paused) synth.resume();
      if (opts.interrupt) synth.cancel();
      const u = new SpeechSynthesisUtterance(String(text));
      u.rate = opts.rate ?? 1.05;
      u.pitch = opts.pitch ?? 1.0;
      u.volume = opts.volume ?? 1.0;
      u.lang = 'en-US';
      const voices = voicesRef.current.length ? voicesRef.current : (synth.getVoices() || []);
      const preferred = voices.find(v => /en-?US/i.test(v.lang) && /Samantha|Google|Natural|Alex/i.test(v.name))
        || voices.find(v => /en-?US/i.test(v.lang))
        || voices.find(v => /en/i.test(v.lang));
      if (preferred) u.voice = preferred;
      u.onstart = () => setSpeaking(true);
      u.onend = () => setSpeaking(false);
      u.onerror = () => setSpeaking(false);
      synth.speak(u);
    } catch {/* ignore */}
  }, []);

  const speak = useCallback((text, opts = {}) => {
    if (!ttsEnabledRef.current || !text) return;
    // Avoid speaking the exact same line back-to-back
    if (lastSpokenRef.current === text && !opts.force) return;
    lastSpokenRef.current = text;

    // Prefer the neural voice. speakNeural resolves true once it has started
    // playback (instant for pre-cached cues); false means fall back.
    if (getStatus() === 'ready') {
      speakNeural(String(text), opts).then((handled) => {
        if (!handled) speakWebSpeech(text, opts);
      });
    } else {
      speakWebSpeech(text, opts);
    }
  }, [speakWebSpeech]);

  const cancel = useCallback(() => {
    cancelNeural();
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    lastSpokenRef.current = '';
  }, []);

  const toggleTts = useCallback(() => {
    // Always unlock the Web Audio context inside this user gesture so the
    // neural engine can play (autoplay policy, esp. iOS/Safari).
    unlockAudio();
    setTtsEnabled(v => {
      const next = !v;
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        const synth = window.speechSynthesis;
        if (v) {
          // Turning OFF
          synth.cancel();
          cancelNeural();
        } else {
          // Turning ON — confirm out loud. Neural if ready, else Web Speech
          // (spoken directly in the gesture to satisfy autoplay policy).
          if (getStatus() === 'ready') {
            speakNeural('Coach on', { interrupt: true });
          } else {
            try {
              synth.cancel();
              if (synth.paused) synth.resume();
              const u = new SpeechSynthesisUtterance('Coach on');
              u.lang = 'en-US';
              u.rate = 1.05;
              u.volume = 1;
              const voices = voicesRef.current.length ? voicesRef.current : (synth.getVoices() || []);
              const pref = voices.find(x => /en-?US/i.test(x.lang) && /Samantha|Google|Natural|Alex/i.test(x.name))
                || voices.find(x => /en-?US/i.test(x.lang))
                || voices.find(x => /en/i.test(x.lang));
              if (pref) u.voice = pref;
              synth.speak(u);
              primedRef.current = true;
            } catch {/* */}
          }
          lastSpokenRef.current = 'Coach on';
        }
      }
      return next;
    });
  }, []);

  // Fire a cue directly from a click handler (unlocks audio in the gesture).
  const speakNow = useCallback((text) => {
    unlockAudio();
    if (getStatus() === 'ready') {
      speakNeural(String(text), { interrupt: true }).then((handled) => {
        if (!handled) speakWebSpeech(text, { interrupt: true });
      });
      lastSpokenRef.current = String(text);
      return;
    }
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const synth = window.speechSynthesis;
    try {
      synth.cancel();
      if (synth.paused) synth.resume();
      const u = new SpeechSynthesisUtterance(String(text));
      u.lang = 'en-US';
      u.volume = 1;
      const voices = voicesRef.current.length ? voicesRef.current : (synth.getVoices() || []);
      const pref = voices.find(x => /en-?US/i.test(x.lang));
      if (pref) u.voice = pref;
      synth.speak(u);
      primedRef.current = true;
      lastSpokenRef.current = String(text);
    } catch {/* */}
  }, [speakWebSpeech]);

  // ── Speech recognition (Siri-style ambient listening) ────
  // Strategy: always-listening with WAKE WORDS. Until a wake word ("hey coach",
  // "coach", "hey fitness", "ok coach") is heard, transcripts are ignored.
  // After wake, enter an "active" window for ~6 seconds during which any speech
  // is parsed as a command. Active state visually surfaces as the Siri-orb.
  const WAKE_RE = /\b(hey coach|ok coach|hi coach|hey fitness|hey fitflow|coach)\b/i;
  const ACTIVE_WINDOW_MS = 6000;

  const enterActive = useCallback(() => {
    setActive(true);
    clearTimeout(activeTimerRef.current);
    activeTimerRef.current = setTimeout(() => setActive(false), ACTIVE_WINDOW_MS);
  }, []);

  const exitActive = useCallback(() => {
    clearTimeout(activeTimerRef.current);
    setActive(false);
  }, []);

  const startListening = useCallback(() => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return;
    if (recognitionRef.current) {
      try { recognitionRef.current.stop(); } catch {/* */ }
    }
    const rec = new SR();
    rec.continuous = true;
    rec.interimResults = true;          // live partial transcript for the orb
    rec.lang = 'en-US';
    rec.onresult = (e) => {
      // Combine the latest results into a rolling transcript
      let interim = '';
      let finalText = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const r = e.results[i];
        if (r.isFinal) finalText += r[0].transcript;
        else interim += r[0].transcript;
      }
      const shown = (finalText || interim).trim();
      if (shown) setTranscript(shown);

      const haystack = (finalText || interim).toLowerCase();
      // 1. Wake-word detection — flips us into active mode
      if (WAKE_RE.test(haystack)) {
        enterActive();
        // Strip the wake phrase so a command in the same utterance still runs
        const stripped = haystack.replace(WAKE_RE, '').trim();
        if (stripped) {
          const cmd = parseCommand(stripped);
          if (cmd && onCommandRef.current) onCommandRef.current(cmd, stripped);
        }
      } else if (activeRef.current) {
        // 2. Already in active conversation window — parse any final result
        if (finalText) {
          const cmd = parseCommand(finalText.toLowerCase().trim());
          if (cmd && onCommandRef.current) {
            onCommandRef.current(cmd, finalText);
            exitActive(); // command consumed, go back to ambient
          }
        }
      }
    };
    rec.onerror = () => {/* swallow */ };
    rec.onend = () => {
      // Auto-restart while we still want to be listening
      if (recognitionRef.current === rec) {
        try { rec.start(); } catch {/* */ }
      }
    };
    try {
      rec.start();
      recognitionRef.current = rec;
      setListening(true);
    } catch {
      setListening(false);
    }
  }, [enterActive, exitActive]);

  // Mirror `active` into a ref so the recognition closure stays current
  const activeRef = useRef(false);
  useEffect(() => { activeRef.current = active; }, [active]);

  const stopListening = useCallback(() => {
    const rec = recognitionRef.current;
    recognitionRef.current = null;
    if (rec) {
      try { rec.stop(); } catch {/* */ }
    }
    setListening(false);
  }, []);

  const toggleListening = useCallback(() => {
    if (listening) stopListening(); else startListening();
  }, [listening, startListening, stopListening]);

  // Cleanup
  useEffect(() => () => {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    if (recognitionRef.current) {
      try { recognitionRef.current.stop(); } catch {/* */ }
      recognitionRef.current = null;
    }
  }, []);

  return {
    speak,
    speakNow,
    cancel,
    ttsEnabled,
    toggleTts,
    listening,
    startListening,
    stopListening,
    toggleListening,
    transcript,
    active,           // wake-word activated — show the orb expanded
    speaking,         // TTS is currently playing — show the orb in "talking" mode
    enterActive,      // let UI manually activate (button-press for accessibility)
    supported,
    voiceModel,       // 'idle' | 'loading' | 'ready' | 'error' — neural TTS status
    modelProgress,    // 0-100 model download progress
  };
}

function parseCommand(transcript) {
  const t = transcript;
  // Symptom / "I want to work on …" intents — handled first so they win over
  // generic keywords (e.g. "my neck hurts" shouldn't be parsed as "next").
  if (/\b(neck (pain|hurts|hurt|ache|sore|stiff|tight)|stiff neck|sore neck|my neck|neck issue)\b/.test(t)) return 'recommend:neck';
  if (/\b((lower|upper)? ?back (pain|hurts|hurt|ache|sore|stiff|tight)|sore back|stiff back|my back|back issue)\b/.test(t)) return 'recommend:back';
  if (/\b(hip (pain|hurts|hurt|ache|sore|tight)|tight hips|sore hips|my hips|hip issue)\b/.test(t)) return 'recommend:hip';
  if (/\b(shoulder (pain|hurts|hurt|ache|sore|tight)|tight shoulders|sore shoulders?|my shoulders?)\b/.test(t)) return 'recommend:shoulder';
  if (/\b(ankle|foot (pain|hurts|ache)|sore feet)\b/.test(t)) return 'recommend:ankle';
  if (/\b(knee (pain|hurts|hurt|ache|sore))\b/.test(t)) return 'recommend:knee';
  if (/\b(core|abs|belly|stomach)\b/.test(t) && /\b(work|train|strengthen|tight|sore)\b/.test(t)) return 'recommend:core';
  if (/\b(stretch|loosen|warm[- ]?up|mobility|mobilize|stiff|tight)\b/.test(t)) return 'recommend:mobility';
  if (/\b(cardio|heart rate|sweat|burn calories|get energy|wake up|energize)\b/.test(t)) return 'recommend:cardio';
  if (/\b(relax|calm|breathe|breathing|yoga|unwind|de-?stress|wind down)\b/.test(t)) return 'recommend:relax';

  if (/\b(skip|next|next exercise|move on|forward)\b/.test(t)) return 'skip';
  if (/\b(previous|back|go back|last one)\b/.test(t)) return 'previous';
  if (/\b(pause|wait|hold on|stop for a moment)\b/.test(t)) return 'pause';
  if (/\b(resume|continue|go on|keep going)\b/.test(t)) return 'resume';
  if (/\b(end workout|stop workout|finish workout|i'?m done|all done|quit|exit)\b/.test(t)) return 'end';
  if (/\b(start|begin|let'?s go|ready|go|now)\b/.test(t)) return 'start';
  if (/\b(mute|quiet|silence|stop talking|shut up)\b/.test(t)) return 'mute';
  if (/\b(unmute|speak|talk|coach on)\b/.test(t)) return 'unmute';
  if (/\b(repeat|say again|what was that|tell me again|come again)\b/.test(t)) return 'repeat';
  if (/\b(how many|count|where am i|status|progress)\b/.test(t)) return 'status';
  if (/\b(what exercise|which exercise|what am i doing|what is this)\b/.test(t)) return 'whatExercise';
  if (/\b(what'?s next|next exercise|coming up|after this)\b/.test(t)) return 'whatsNext';
  if (/\b(how many left|how many more|how much left|remaining)\b/.test(t)) return 'howManyLeft';
  if (/\b(how am i doing|how'?s my form|form check|am i doing it right)\b/.test(t)) return 'formCheck';
  if (/\b(slower|slow down|too fast)\b/.test(t)) return 'slower';
  if (/\b(faster|speed up|too slow|hurry)\b/.test(t)) return 'faster';
  if (/\b(louder|volume up|can'?t hear|speak up)\b/.test(t)) return 'louder';
  if (/\b(softer|quieter|volume down|too loud)\b/.test(t)) return 'softer';
  if (/\b(good job|well done|thanks|thank you)\b/.test(t)) return 'thanks';
  if (/\b(encourage|motivate|pump me up|cheer)\b/.test(t)) return 'motivate';
  if (/\b(help|commands|what can i say)\b/.test(t)) return 'help';
  return null;
}
