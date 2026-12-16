import { useEffect, useRef, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useWorkoutStore } from '../../store/workoutStore';
import { usePoseDetection } from '../../hooks/usePoseDetection';
import { createExerciseTracker, getExerciseInstruction } from '../../utils/poseValidation';
import { useVoiceAssistant } from '../../hooks/useVoiceAssistant';
import { useOrientation } from '../../hooks/useOrientation';
import { useGuidedSteps } from '../../hooks/useGuidedSteps';
import Button from '../common/Button';
import ExerciseDemo from '../ui/ExerciseDemo';
import RecordingStatus from '../ui/RecordingStatus';
import SiriOrb from '../ui/SiriOrb';
import { workoutData } from '../../utils/tokens';

const GETREADY_SECS = 3;
const REST_SECS = 10;

// MoveNet keypoint indices
const PAIRS = [[5,7],[7,9],[6,8],[8,10],[5,6],[5,11],[6,12],[11,12],[11,13],[13,15],[12,14],[14,16]];

export default function LiveWorkout() {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const previousPoseRef = useRef(null);
  const animFrameRef = useRef(null);
  const timerRef = useRef(null);
  const streamRef = useRef(null);
  const trackerRef = useRef(null);
  const smoothKpRef = useRef(null);   // EMA-smoothed keypoints for a steady skeleton overlay

  const workoutType = useWorkoutStore((s) => s.workoutType);
  const setIsRunning = useWorkoutStore((s) => s.setIsRunning);
  const setDuration = useWorkoutStore((s) => s.setDuration);
  const setScreen = useWorkoutStore((s) => s.setScreen);
  const incrementReps = useWorkoutStore((s) => s.incrementReps);

  const { detector, estimatePose } = usePoseDetection();

  const workout = workoutData[workoutType] || workoutData.yoga;
  const exercises = workout.exercises;

  const [exIdx, setExIdx] = useState(0);
  const [phase, setPhase] = useState('getReady');
  const [countdown, setCountdown] = useState(GETREADY_SECS);
  const [holdLeft, setHoldLeft] = useState(0);
  const [repCount, setRepCount] = useState(0);
  const [totalTime, setTotalTime] = useState(0);
  const [poseFlash, setPoseFlash] = useState(false);
  const [cameraReady, setCameraReady] = useState(false);
  const [formFeedback, setFormFeedback] = useState('');
  const [poseScore, setPoseScore] = useState(null); // 0-100
  const [trackerState, setTrackerState] = useState({ side: null, phase: 'idle', quadrantsHit: 0 });
  const [paused, setPaused] = useState(false);

  const currentEx = exercises[exIdx];
  const isLast = exIdx === exercises.length - 1;
  const exerciseInstruction = getExerciseInstruction(currentEx.name);
  const { isPhone, isLandscape } = useOrientation();
  const gridClass = isPhone && isLandscape ? 'workout-grid workout-grid--landscape' : 'workout-grid';

  // ── Voice assistant ───────────────────────────────────────
  const handleSkipRef = useRef(null);
  const handleEndRef = useRef(null);
  const handleRecommendRef = useRef(null);
  const handlePreviousRef = useRef(null);
  const handlePauseRef = useRef(null);
  const handleResumeRef = useRef(null);
  const voice = useVoiceAssistant({
    onCommand: (cmd, raw) => {
      if (cmd === 'skip' || cmd === 'start') { voice.speak('Skipping', { force: true, interrupt: true }); handleSkipRef.current?.(); }
      else if (cmd === 'previous') { voice.speak('Going back', { force: true, interrupt: true }); handlePreviousRef.current?.(); }
      else if (cmd === 'pause') { handlePauseRef.current?.(); }
      else if (cmd === 'resume') { handleResumeRef.current?.(); }
      else if (cmd === 'end') { voice.speak('Ending workout', { force: true, interrupt: true }); handleEndRef.current?.(); }
      else if (cmd === 'mute') { voice.toggleTts && voice.toggleTts(); }
      else if (cmd === 'unmute') { if (!voice.ttsEnabled) voice.toggleTts && voice.toggleTts(); }
      else if (cmd === 'repeat') { voice.speak(`${currentEx.name}. ${exerciseInstruction}`, { interrupt: true, force: true }); }
      else if (cmd === 'status') {
        const pre = pausedRef.current ? 'Paused. ' : '';
        const msg = currentEx.type === 'hold'
          ? `${pre}${currentEx.name}. ${holdLeftRef.current} seconds remaining.`
          : `${pre}${currentEx.name}. ${repCountRef.current} of ${currentEx.reps} reps done.`;
        voice.speak(msg, { interrupt: true, force: true });
      }
      else if (cmd === 'whatExercise') {
        voice.speak(`You're doing ${currentEx.name}. ${exerciseInstruction}`, { interrupt: true, force: true });
      }
      else if (cmd === 'whatsNext') {
        const nextEx = exercises[exIdxRef.current + 1];
        voice.speak(nextEx ? `Next up is ${nextEx.name}.` : "This is the last exercise.", { interrupt: true, force: true });
      }
      else if (cmd === 'howManyLeft') {
        if (currentEx.type === 'hold') {
          voice.speak(`${holdLeftRef.current} seconds left.`, { interrupt: true, force: true });
        } else {
          const left = currentEx.reps - repCountRef.current;
          voice.speak(`${left} reps to go.`, { interrupt: true, force: true });
        }
      }
      else if (cmd === 'formCheck') {
        const score = poseScoreRef.current;
        if (score === null) voice.speak("I can't see you well enough to check form. Step back so your full body is visible.", { interrupt: true, force: true });
        else if (score > 80) voice.speak("Your form looks great! Keep it up.", { interrupt: true, force: true });
        else if (score > 50) voice.speak("Form is okay. Try to keep your full body in frame.", { interrupt: true, force: true });
        else voice.speak("I can barely see you. Step back and make sure there's good lighting.", { interrupt: true, force: true });
      }
      else if (cmd === 'slower') {
        voice.speak("Take your time. Go at your own pace.", { interrupt: true, force: true });
      }
      else if (cmd === 'faster') {
        voice.speak("Pick up the pace! You got this.", { interrupt: true, force: true });
      }
      else if (cmd === 'louder') {
        voice.speak("I'll speak louder!", { interrupt: true, force: true, volume: 1.0 });
      }
      else if (cmd === 'softer') {
        voice.speak("Okay, speaking softer.", { interrupt: true, force: true, volume: 0.5 });
      }
      else if (cmd === 'thanks') {
        const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
        voice.speak(pick(["You're welcome!", "You're doing amazing!", "Keep crushing it!", "Happy to help!"]), { interrupt: true, force: true });
      }
      else if (cmd === 'motivate') {
        const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
        voice.speak(pick([
          "You're stronger than you think! Let's go!",
          "Every rep counts. Push through!",
          "Champions are made in moments like this!",
          "Your future self will thank you. Keep going!",
          "Pain is temporary, progress is forever!",
        ]), { interrupt: true, force: true });
      }
      else if (cmd === 'help') {
        voice.speak('Say things like: skip, previous, pause, resume, status, what exercise is this, how many left, how am I doing, what\'s next, motivate me, I have neck pain, or end workout.', { interrupt: true, force: true });
      }
      else if (cmd && cmd.startsWith('recommend:')) {
        const symptom = cmd.slice('recommend:'.length);
        handleRecommendRef.current?.(symptom, raw);
      }
    },
  });
  const { speak: rawSpeak, speakNow, cancel, ttsEnabled, toggleTts, listening, toggleListening, startListening, transcript, active: voiceActive, speaking: voiceSpeaking, enterActive, supported, voiceModel, modelProgress } = voice;
  const orbState = voiceActive ? 'active' : voiceSpeaking ? 'speaking' : 'idle';
  // Ongoing-voice indicator state: what the always-on voice-wave should say.
  const voiceState = voiceSpeaking ? 'speaking' : voiceActive ? 'listening'
    : voiceModel === 'loading' ? 'loading' : 'live';
  const voiceLabel = voiceState === 'speaking' ? 'Coaching'
    : voiceState === 'listening' ? 'Listening'
    : voiceState === 'loading' ? `Warming up voice ${modelProgress || 0}%`
    : 'Coach live';
  // refs so the onCommand callback sees current values without recreating the callback
  const repCountRef = useRef(0);
  const holdLeftRef = useRef(0);
  const pausedRef = useRef(false);
  const poseScoreRef = useRef(null);
  const exIdxRef = useRef(0);
  const cameraReadyRef = useRef(false);
  useEffect(() => { repCountRef.current = repCount; }, [repCount]);
  useEffect(() => { holdLeftRef.current = holdLeft; }, [holdLeft]);
  useEffect(() => { pausedRef.current = paused; }, [paused]);
  useEffect(() => { poseScoreRef.current = poseScore; }, [poseScore]);
  useEffect(() => { exIdxRef.current = exIdx; }, [exIdx]);
  useEffect(() => { cameraReadyRef.current = cameraReady; }, [cameraReady]);

  // The coach only talks while the camera is actively scanning the body.
  // All automatic coaching cues (countdowns, phase changes, rep encouragement,
  // directional pacing) route through this gate; if the scan isn't running we
  // stay silent. Direct voice-command replies still use the raw speak.
  const speak = useCallback((text, opts = {}) => {
    if (!cameraReadyRef.current) return;
    rawSpeak(text, opts);
  }, [rawSpeak]);

  // Auto-start listening once on mount (user just clicked "Start Workout" — that's the gesture)
  useEffect(() => {
    if (supported.stt && !listening) {
      try { startListening(); } catch {/* */}
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [supported.stt]);

  // Onboard the user to wake-word conversation — but only once the camera scan
  // is actually running, so the coach never speaks before it can see you.
  const greetedRef = useRef(false);
  useEffect(() => {
    if (greetedRef.current || !cameraReady) return;
    greetedRef.current = true;
    const t = setTimeout(() => {
      speakNow('Voice coach ready. Tap the orb or say "hey coach", then tell me what hurts — like, I have neck pain — and I\'ll pick an exercise for you.');
    }, 600);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cameraReady]);

  // Voice-guided step pacer — emits cadenced "Left / Right / Up / Down …" cues
  const guidedActive = phase === 'exercising' && currentEx.type === 'reps' && ttsEnabled && !paused && cameraReady;
  const { currentStep: guidedStep } = useGuidedSteps({
    exerciseName: currentEx.name,
    active: guidedActive,
    speak,
  });

  // Rebuild the per-exercise tracker whenever the exercise changes
  useEffect(() => {
    trackerRef.current = createExerciseTracker(currentEx.name);
    previousPoseRef.current = null;
    smoothKpRef.current = null;   // start fresh so the skeleton doesn't lerp across exercises
  }, [exIdx, currentEx.name]);

  // ── Phase logic ───────────────────────────────────────────
  const advanceToNext = useCallback(() => {
    const next = exIdx + 1;
    if (next >= exercises.length) {
      setPhase('done');
      setIsRunning(false);
      if (streamRef.current) { streamRef.current.getTracks().forEach(t => t.stop()); streamRef.current = null; }
      setTimeout(() => setScreen('results'), 1000);
    } else {
      setExIdx(next);
      setRepCount(0);
      previousPoseRef.current = null;
      setPhase('getReady');
      setCountdown(GETREADY_SECS);
    }
  }, [exIdx, exercises.length]);

  // ── Camera: acquire stream once ───────────────────────────
  useEffect(() => {
    const startCamera = async () => {
      try {
        if (streamRef.current && streamRef.current.active) return;
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } },
          audio: false,
        });
        streamRef.current = stream;
        setCameraReady(true);
      } catch (err) {
        console.warn('Camera unavailable:', err.message);
      }
    };
    startCamera();
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(t => t.stop());
        streamRef.current = null;
      }
      cancelAnimationFrame(animFrameRef.current);
    };
  }, []);

  // ── Attach stream to video element on every phase change ─
  // (motion.div remounts the video DOM node when key changes, so we must reattach)
  useEffect(() => {
    const video = videoRef.current;
    const stream = streamRef.current;
    if (!video || !stream) return;

    if (video.srcObject !== stream) {
      video.srcObject = stream;
    }

    const tryPlay = async () => {
      try {
        await video.play();
      } catch (e) {
        // Try again shortly — element might not be fully in DOM yet
        setTimeout(() => { video.play().catch(() => {}); }, 100);
      }
    };
    tryPlay();
  }, [phase, exIdx, cameraReady]);

  // ── Total timer ───────────────────────────────────────────
  useEffect(() => {
    const id = setInterval(() => setTotalTime(t => t + 1), 1000);
    return () => clearInterval(id);
  }, []);
  useEffect(() => { setDuration(totalTime * 1000); }, [totalTime]);

  // Voice coaching on phase changes — voice-first narration
  useEffect(() => {
    if (phase === 'getReady') {
      speak(`Next up: ${currentEx.name}. ${exerciseInstruction}. Get ready.`, { interrupt: true, force: true });
    } else if (phase === 'exercising') {
      const goal = currentEx.type === 'hold'
        ? `Hold for ${currentEx.duration} seconds`
        : `${currentEx.reps} reps`;
      speak(`Go! ${goal}.`, { interrupt: true, force: true });
    } else if (phase === 'rest') {
      const nextEx = exercises[exIdx + 1];
      const tail = nextEx ? ` Next up, ${nextEx.name}.` : '';
      speak(`Great work. Rest ${REST_SECS} seconds.${tail}`, { interrupt: true, force: true });
    } else if (phase === 'done') {
      speak('Workout complete! Amazing job.', { interrupt: true, force: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, exIdx]);

  // Spoken countdown during getReady: "Three… Two… One… Go!"
  useEffect(() => {
    if (phase !== 'getReady') return;
    if (countdown === 3) speak('Three', { force: true });
    else if (countdown === 2) speak('Two', { force: true });
    else if (countdown === 1) speak('One', { force: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, countdown]);

  // Spoken cues at the end of a HOLD: "Three, two, one"
  useEffect(() => {
    if (phase !== 'exercising' || currentEx.type !== 'hold') return;
    if (holdLeft === 3) speak('Three', { force: true });
    else if (holdLeft === 2) speak('Two', { force: true });
    else if (holdLeft === 1) speak('One', { force: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, holdLeft]);

  // Rep milestone cues — varied encouragement so it feels like a real coach
  const milestoneRef = useRef({ half: false, almost: false, two: false, one: false });
  useEffect(() => {
    if (phase !== 'exercising' || currentEx.type !== 'reps') {
      milestoneRef.current = { half: false, almost: false, two: false, one: false };
      return;
    }
    const total = currentEx.reps;
    const remaining = total - repCount;
    const halfway = Math.floor(total / 2);
    const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

    if (!milestoneRef.current.half && repCount === halfway && repCount > 0 && remaining > 3) {
      milestoneRef.current.half = true;
      setTimeout(() => speak(pick(['Halfway there!', 'Nice work — halfway!', 'Keep going, halfway done!']), { force: true }), 250);
    }
    // "Almost there" around 80% complete (only if there are enough reps for it to matter)
    if (!milestoneRef.current.almost && total >= 6 && repCount > 0 && repCount / total >= 0.8 && remaining > 2) {
      milestoneRef.current.almost = true;
      setTimeout(() => speak(pick(['Almost there!', "You've got this!", 'Push through!']), { force: true }), 250);
    }
    if (!milestoneRef.current.two && remaining === 2 && repCount > 0) {
      milestoneRef.current.two = true;
      setTimeout(() => speak('Two more!', { force: true }), 250);
    }
    if (!milestoneRef.current.one && remaining === 1 && repCount > 0) {
      milestoneRef.current.one = true;
      setTimeout(() => speak(pick(['Last one!', 'One more — finish strong!', 'Final rep!']), { force: true }), 250);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [repCount, phase]);

  useEffect(() => {
    clearInterval(timerRef.current);
    if (paused) return () => clearInterval(timerRef.current);
    if (phase === 'getReady') {
      // Resume from current countdown instead of resetting to 3 (so resume from pause works).
      timerRef.current = setInterval(() => setCountdown(c => {
        if (c <= 1) { clearInterval(timerRef.current); setPhase('exercising'); if (currentEx.type === 'hold') setHoldLeft(currentEx.duration); return 0; }
        return c - 1;
      }), 1000);
    }
    if (phase === 'exercising' && currentEx.type === 'hold') {
      timerRef.current = setInterval(() => setHoldLeft(h => {
        if (h <= 1) { clearInterval(timerRef.current); setPhase('rest'); setCountdown(REST_SECS); return 0; }
        return h - 1;
      }), 1000);
    }
    if (phase === 'rest') {
      timerRef.current = setInterval(() => setCountdown(c => {
        if (c <= 1) { clearInterval(timerRef.current); advanceToNext(); return 0; }
        return c - 1;
      }), 1000);
    }
    return () => clearInterval(timerRef.current);
  }, [phase, exIdx, paused]);

  // Seed timer values when the phase first enters (so they're correct on initial entry
  // but don't get reset when paused/resumed)
  useEffect(() => {
    if (phase === 'getReady') setCountdown(GETREADY_SECS);
    if (phase === 'exercising' && currentEx.type === 'hold') setHoldLeft(currentEx.duration);
    if (phase === 'rest') setCountdown(REST_SECS);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, exIdx]);

  // ── Pose detection + skeleton drawing ────────────────────
  useEffect(() => {
    if (!detector || !cameraReady) return;
    let running = true;

    const loop = async () => {
      if (!running) return;
      try {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      if (video && canvas && video.readyState >= 2 && !video.paused && video.videoWidth > 0) {
        const result = await estimatePose(video);
        if (result?.length > 0) {
          const kp = result[0].keypoints;
          // Smooth the keypoints before drawing so the skeleton tracks the body
          // steadily instead of jittering frame-to-frame. Scoring/rep detection
          // still use the raw `kp` for responsiveness.
          const smoothed = smoothKeypoints(smoothKpRef.current, kp);
          smoothKpRef.current = smoothed;
          drawFrame(canvas, video, smoothed);

          // Score visibility of key landmarks
          const score = calcVisibilityScore(kp);
          setPoseScore(score);

          // Position feedback (use video intrinsic dims since keypoints are in video coords)
          const fb = getPositionFeedback(kp, video);
          setFormFeedback(fb);

          // Detect palm gesture for start/stop
          const gesture = detectPalmGesture(kp);
          if (gesture === 'palm_up' && phase === 'getReady') {
            // Could auto-start on palm up
          }
          if (gesture === 'palm_down' && phase === 'exercising') {
            // Could auto-stop on palm down
          }

          // Track hip motion safely
          try {
            const hipMotion = detectHipMotion(kp, previousPoseRef.current);
            // Hip motion available for future use
          } catch (e) {
            console.warn('Hip tracking error:', e.message);
          }
          // Exercise-specific rep detection + live state for UI
          // Skip entirely when paused so reps don't accumulate while the user is mid-conversation.
          if (phase === 'exercising' && currentEx.type === 'reps' && trackerRef.current && !pausedRef.current) {
            const result = trackerRef.current.update(kp);
            setTrackerState({ side: result.side, phase: result.phase, quadrantsHit: result.quadrantsHit });
            if (result.rep) {
              setRepCount(r => {
                const next = r + 1;
                incrementReps();
                setPoseFlash(true);
                setTimeout(() => setPoseFlash(false), 400);
                // Voice: directional guidance — varied phrasing keeps it from sounding robotic.
                // Skipped when the guided pacer is already calling out cues at its own cadence.
                if (!guidedActive) {
                  const leftCues  = ['Turn left', 'Left', 'Now left', 'Good — left'];
                  const rightCues = ['Turn right', 'Right', 'Now right', 'Good — right'];
                  const evenCues  = ['Well done', 'Excellent', 'Nailed it', 'Nice rep', 'Keep going', 'Strong'];
                  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
                  if (result.side === 'left') speak(pick(leftCues), { force: true, interrupt: true });
                  else if (result.side === 'right') speak(pick(rightCues), { force: true, interrupt: true });
                  else speak(pick(evenCues), { force: true, interrupt: true });
                }
                if (next >= currentEx.reps) { clearInterval(timerRef.current); setPhase('rest'); }
                return next;
              });
            }
          }
          previousPoseRef.current = kp;
        } else {
          // No pose — draw position guide
          drawPositionGuide(canvas, video);
          setFormFeedback('Step back so your full body is visible');
          setPoseScore(null);
        }
      }
      if (running) animFrameRef.current = requestAnimationFrame(loop);
    };
    loop();
    return () => { running = false; cancelAnimationFrame(animFrameRef.current); };
  }, [detector, cameraReady, phase, exIdx]);

  const handleSkip = () => { clearInterval(timerRef.current); cancelAnimationFrame(animFrameRef.current); advanceToNext(); };
  const handleEnd = () => { clearInterval(timerRef.current); cancel?.(); if (streamRef.current) { streamRef.current.getTracks().forEach(t => t.stop()); } setIsRunning(false); setScreen('results'); };

  // Symptom → preferred exercises map (in priority order).
  // Picks the first one that's actually in the current workout's lineup;
  // falls back to a spoken suggestion if nothing matches.
  const jumpToExercise = useCallback((targetName, spokenIntro) => {
    const idx = exercises.findIndex(e => e.name.toLowerCase() === targetName.toLowerCase());
    if (idx === -1) return false;
    clearInterval(timerRef.current);
    cancelAnimationFrame(animFrameRef.current);
    setExIdx(idx);
    setRepCount(0);
    previousPoseRef.current = null;
    setPhase('getReady');
    setCountdown(GETREADY_SECS);
    if (spokenIntro) voice.speak(spokenIntro, { interrupt: true, force: true });
    return true;
  }, [exercises, voice]);

  const handleRecommend = useCallback((symptom, raw) => {
    const SYMPTOM_MAP = {
      neck:     { picks: ['Neck Rotation', 'Shoulder Rolls', 'Cat-Cow Flow', 'Thoracic Rotation'], reason: 'neck' },
      back:     { picks: ['Cat-Cow Flow', 'Thoracic Rotation', "Child's Pose", 'Standing Twist'], reason: 'back' },
      hip:      { picks: ['Hip Circles', 'Lateral Lunge', 'Warrior I'], reason: 'hips' },
      shoulder: { picks: ['Shoulder Rolls', 'Arm Circles', 'Thoracic Rotation', 'Downward Dog'], reason: 'shoulders' },
      ankle:    { picks: ['Ankle Circles', 'Standing Balance'], reason: 'ankles' },
      knee:     { picks: ['Standing Balance', 'Lateral Lunge'], reason: 'knees' },
      core:     { picks: ['Cat-Cow Flow', 'Standing Twist', 'Mountain Pose'], reason: 'core' },
      mobility: { picks: ['Hip Circles', 'Shoulder Rolls', 'Cat-Cow Flow', 'Thoracic Rotation', 'Ankle Circles'], reason: 'mobility' },
      cardio:   { picks: ['Jumping Jacks', 'High Knees', 'Butt Kicks', 'March in Place'], reason: 'cardio' },
      relax:    { picks: ["Child's Pose", 'Mountain Pose', 'Forward Fold', 'Downward Dog'], reason: 'relaxation' },
    };
    const entry = SYMPTOM_MAP[symptom];
    if (!entry) return;
    for (const name of entry.picks) {
      const hit = exercises.find(e => e.name.toLowerCase() === name.toLowerCase());
      if (hit) {
        jumpToExercise(hit.name, `Got it — let's do ${hit.name} for your ${entry.reason}. Get ready.`);
        return;
      }
    }
    // Nothing in current workout matches — give a spoken suggestion of where to find it.
    const elsewhere = [];
    for (const [type, w] of Object.entries(workoutData)) {
      for (const name of entry.picks) {
        if (w.exercises?.some(e => e.name.toLowerCase() === name.toLowerCase())) {
          elsewhere.push({ type: w.label, name });
          break;
        }
      }
    }
    if (elsewhere.length) {
      const sug = elsewhere[0];
      voice.speak(`This routine doesn't include exercises for your ${entry.reason}. Try the ${sug.type} workout — it has ${sug.name}.`, { interrupt: true, force: true });
    } else {
      voice.speak(`I don't have a specific exercise for that right now.`, { interrupt: true, force: true });
    }
  }, [exercises, jumpToExercise, voice]);

  // Pause: freeze the active timer (and rep counting). Resume picks back up
  // from wherever the countdown / hold left off — see the timer effect.
  const handlePause = useCallback(() => {
    if (pausedRef.current) { voice.speak('Already paused.', { force: true, interrupt: true }); return; }
    setPaused(true);
    clearInterval(timerRef.current);
    voice.speak('Paused. Say "resume" when you\'re ready.', { force: true, interrupt: true });
  }, [voice]);

  const handleResume = useCallback(() => {
    if (!pausedRef.current) { voice.speak('Already going.', { force: true, interrupt: true }); return; }
    setPaused(false);
    voice.speak('Resuming.', { force: true, interrupt: true });
  }, [voice]);

  // Previous exercise — jumps back one and re-enters getReady. No-op on the first.
  const handlePrevious = useCallback(() => {
    if (exIdx === 0) { voice.speak("That's the first exercise.", { force: true, interrupt: true }); return; }
    clearInterval(timerRef.current);
    cancelAnimationFrame(animFrameRef.current);
    setExIdx(exIdx - 1);
    setRepCount(0);
    previousPoseRef.current = null;
    setPhase('getReady');
    setCountdown(GETREADY_SECS);
    setPaused(false);
  }, [exIdx, voice]);

  handleSkipRef.current = handleSkip;
  handleEndRef.current = handleEnd;
  handleRecommendRef.current = handleRecommend;
  handlePreviousRef.current = handlePrevious;
  handlePauseRef.current = handlePause;
  handleResumeRef.current = handleResume;
  const fmt = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

  if (phase === 'done') {
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ textAlign: 'center', paddingTop: '80px' }}>
        <div style={{ fontSize: '64px', marginBottom: '16px' }}>🎉</div>
        <h2 style={{ fontSize: '28px', fontWeight: '700' }}>All done!</h2>
      </motion.div>
    );
  }

  // ── GET READY ─────────────────────────────────────────────
  if (phase === 'getReady') {
    return (
      <motion.div key={`ready-${exIdx}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <WorkoutProgress exercises={exercises} exIdx={exIdx} color={workout.color} phase={phase} />
        <VoiceBar
          ttsEnabled={ttsEnabled}
          toggleTts={toggleTts}
          speakNow={speakNow}
          currentExName={currentEx.name}
          listening={listening}
          toggleListening={toggleListening}
          supported={supported}
          color={workout.color}
        />
        <div className={gridClass} style={{ marginTop: '16px' }}>
          {/* Camera */}
          <div style={{ position: 'relative' }}>
            <CameraView videoRef={videoRef} canvasRef={canvasRef} color={workout.color} cameraReady={cameraReady} isLive />
            {formFeedback && (
              <div style={{ position: 'absolute', bottom: 12, left: '50%', transform: 'translateX(-50%)', whiteSpace: 'nowrap', background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(8px)', borderRadius: '100px', padding: '5px 14px', fontSize: '13px', fontWeight: '600', color: '#fff' }}>
                {formFeedback}
              </div>
            )}
          </div>

          {/* Info */}
          <div>
            <p style={{ fontSize: '13px', color: workout.color, fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: '4px' }}>
              Exercise {exIdx + 1} of {exercises.length} · Get Ready
            </p>
            <h2 style={{ fontSize: '30px', fontWeight: '800', letterSpacing: '-0.5px', marginBottom: '4px', lineHeight: 1.1 }}>
              {currentEx.icon} {currentEx.name}
            </h2>
            <p style={{ fontSize: '15px', color: 'rgba(235,235,245,0.6)', marginBottom: '16px', fontWeight: '600' }}>{currentEx.sets}</p>

            {/* Countdown ring */}
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '18px' }}>
              <CountdownRing value={countdown} total={GETREADY_SECS} color={workout.color} size={108} />
            </div>

            {/* WHAT TO DO — directive + animated demo */}
            <div style={{
              background: `linear-gradient(135deg, ${workout.color}22, ${workout.color}0A)`,
              borderRadius: '16px',
              padding: '14px 16px',
              border: `1.5px solid ${workout.color}55`,
              marginBottom: '10px',
              display: 'flex',
              alignItems: 'center',
              gap: '14px',
            }}>
              <div style={{ flexShrink: 0, background: 'rgba(0,0,0,0.35)', borderRadius: '14px', padding: '4px', boxShadow: `inset 0 0 24px ${workout.color}22` }}>
                <ExerciseDemo exerciseName={currentEx.name} color={workout.color} size={120} />
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ fontSize: '12px', color: workout.color, fontWeight: '800', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '6px' }}>▶ What to do</p>
                <p style={{ fontSize: '18px', color: '#fff', fontWeight: '700', lineHeight: 1.3, margin: 0 }}>{exerciseInstruction}</p>
              </div>
            </div>

            {/* Form cue + tip */}
            <div style={{ background: '#1C1C1E', borderRadius: '14px', padding: '14px 16px', border: `1px solid ${workout.color}20`, marginBottom: '10px' }}>
              <p style={{ fontSize: '12px', color: workout.color, fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.6px', marginBottom: '6px' }}>Form</p>
              <p style={{ fontSize: '15px', color: '#fff', lineHeight: '1.55', marginBottom: '10px', fontWeight: '500' }}>{currentEx.cue}</p>
              <div style={{ height: '0.5px', background: 'rgba(84,84,88,0.35)', marginBottom: '10px' }} />
              <p style={{ fontSize: '14px', color: 'rgba(235,235,245,0.6)', lineHeight: '1.5' }}>💡 {currentEx.tip}</p>
            </div>

            <ElapsedPill totalTime={totalTime} color={workout.color} />
          </div>
        </div>
      </motion.div>
    );
  }

  // ── REST ──────────────────────────────────────────────────
  if (phase === 'rest') {
    const nextEx = exercises[exIdx + 1];
    return (
      <motion.div key="rest" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <WorkoutProgress exercises={exercises} exIdx={exIdx} color={workout.color} phase={phase} />
        <VoiceBar
          ttsEnabled={ttsEnabled}
          toggleTts={toggleTts}
          speakNow={speakNow}
          currentExName={currentEx.name}
          listening={listening}
          toggleListening={toggleListening}
          supported={supported}
          color={workout.color}
        />
        <div className={gridClass} style={{ marginTop: '16px' }}>
          <div style={{ position: 'relative' }}>
            <CameraView videoRef={videoRef} canvasRef={canvasRef} color={workout.color} cameraReady={cameraReady} isLive={false} />
          </div>
          <div style={{ textAlign: 'center' }}>
            <p style={{ fontSize: '12px', color: '#30D158', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.7px', marginBottom: '4px' }}>✓ Nice work!</p>
            <h2 style={{ fontSize: '24px', fontWeight: '700', marginBottom: '4px' }}>Rest</h2>
            <p style={{ fontSize: '13px', color: 'rgba(235,235,245,0.5)', marginBottom: '18px' }}>
              {isLast ? 'Last exercise done!' : `Next: ${nextEx?.icon} ${nextEx?.name}`}
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '16px' }}>
              <RestRing seconds={countdown} total={REST_SECS} color={workout.color} />
            </div>
            {nextEx && (
              <div style={{ background: '#1C1C1E', borderRadius: '14px', padding: '12px 14px', border: '1px solid rgba(84,84,88,0.35)', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '12px', textAlign: 'left' }}>
                <span style={{ fontSize: '26px' }}>{nextEx.icon}</span>
                <div>
                  <p style={{ fontSize: '11px', color: 'rgba(235,235,245,0.4)', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.4px', marginBottom: '2px' }}>Coming up</p>
                  <p style={{ fontSize: '15px', fontWeight: '600', color: '#fff' }}>{nextEx.name}</p>
                  <p style={{ fontSize: '12px', color: 'rgba(235,235,245,0.5)' }}>{nextEx.sets}</p>
                </div>
              </div>
            )}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <Button variant="secondary" onClick={handleSkip}>Skip Rest</Button>
              <Button variant="secondary" onClick={handleEnd} color="#FF453A">End</Button>
            </div>
            <ElapsedPill totalTime={totalTime} color={workout.color} />
          </div>
        </div>
      </motion.div>
    );
  }

  // ── EXERCISING ────────────────────────────────────────────
  return (
    <motion.div
      key={`ex-${exIdx}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      style={{
        // Fit-to-viewport: everything visible in the first fold without scrolling.
        // Subtract header (≈48px) + app-container top/bottom padding (16+16) + safe-area + a small buffer.
        height: 'calc(100dvh - 110px - env(safe-area-inset-top) - env(safe-area-inset-bottom))',
        display: 'flex',
        flexDirection: 'column',
        gap: '6px',
        overflow: 'hidden',
      }}
    >
      <WorkoutProgress exercises={exercises} exIdx={exIdx} color={workout.color} phase={phase} />

      {/* Title row — phone-at-distance: bigger exercise name + larger orb */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px' }}>
        <div style={{ minWidth: 0, flex: 1 }}>
          <p style={{ fontSize: '13px', color: workout.color, fontWeight: '800', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '2px' }}>
            {exIdx + 1} / {exercises.length}
          </p>
          <h2 style={{ fontSize: '26px', fontWeight: '900', letterSpacing: '-0.4px', lineHeight: 1.05, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {currentEx.icon} {currentEx.name}
          </h2>
        </div>
        {/* Bigger orb — primary affordance for "tell me what hurts". */}
        <SiriOrb size={52} state={orbState} color={workout.color} onTap={() => { enterActive(); speakNow("I'm listening."); }} />
        <span style={{ fontSize: '15px', color: workout.color, fontWeight: '800', fontVariantNumeric: 'tabular-nums', background: `${workout.color}20`, borderRadius: '100px', padding: '6px 12px', border: `1.5px solid ${workout.color}40` }}>
          {Math.floor(totalTime / 60)}:{String(totalTime % 60).padStart(2, '0')}
        </span>
      </div>

      {/* Camera — flex-shrinks to leave room for everything below */}
      <div style={{ position: 'relative', flex: '1 1 auto', minHeight: 0 }}>
        <div style={{
          position: 'relative', borderRadius: '18px', overflow: 'hidden',
          background: '#0A0A0A', height: '100%', width: '100%',
          border: `2px solid ${poseFlash ? workout.color : cameraReady ? workout.color + '55' : 'rgba(84,84,88,0.35)'}`,
          boxShadow: cameraReady ? `0 8px 32px ${workout.color}25` : 'none',
          transition: 'border-color 0.15s',
        }}>
          {/* Video uses cover so it fills. The drawFrame function projects
              keypoints through the SAME cover transform, so the skeleton
              lines up with the visible body. */}
          <video ref={videoRef} autoPlay muted playsInline
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', transform: 'scaleX(-1)', backgroundColor: '#000' }}
          />
          <canvas ref={canvasRef}
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none', transform: 'scaleX(-1)', zIndex: 2 }}
          />
          {!cameraReady && (
            <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '8px', background: '#0A0A0A' }}>
              <span style={{ fontSize: '32px' }}>📷</span>
              <span style={{ fontSize: '13px', fontWeight: '600', color: '#fff' }}>Camera access needed</span>
            </div>
          )}

          {/* LIVE pill — enlarged for at-distance readability */}
          {cameraReady && (
            <div style={{ position: 'absolute', top: 10, left: 10, background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)', borderRadius: '100px', padding: '6px 14px', display: 'flex', alignItems: 'center', gap: '7px', zIndex: 3 }}>
              <div style={{ width: '9px', height: '9px', borderRadius: '50%', background: paused ? '#FF9F0A' : '#FF453A', animation: paused ? 'none' : 'glowPulse 1s ease infinite' }} />
              <span style={{ fontSize: '14px', fontWeight: '800', color: '#fff', letterSpacing: '0.5px' }}>{paused ? 'PAUSED' : 'LIVE'}</span>
            </div>
          )}

          {/* Ongoing-voice indicator — an always-on equalizer ("treble") so the
              user always knows the coach is live. Amplifies while it speaks or
              listens; idles with a gentle pulse otherwise. */}
          {cameraReady && (
            <div style={{
              position: 'absolute', top: 10, left: '50%', transform: 'translateX(-50%)',
              background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)',
              borderRadius: '100px', padding: '6px 12px',
              display: 'flex', alignItems: 'center', gap: '8px', zIndex: 3,
              border: `1.5px solid ${workout.color}${voiceState === 'live' ? '33' : '88'}`,
              maxWidth: 'calc(100% - 200px)',
            }}>
              <VoiceWave color={workout.color} state={voiceState} />
              <span style={{ fontSize: '12px', fontWeight: '800', color: '#fff', letterSpacing: '0.3px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {voiceLabel}
              </span>
            </div>
          )}

          {/* Form pill — enlarged */}
          {poseScore !== null && (
            <div style={{ position: 'absolute', top: 10, right: 10, background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(8px)', borderRadius: '100px', padding: '6px 14px', display: 'flex', alignItems: 'center', gap: '7px', zIndex: 3 }}>
              <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: poseScore > 70 ? '#30D158' : '#FF9F0A' }} />
              <span style={{ fontSize: '15px', fontWeight: '800', color: poseScore > 70 ? '#30D158' : '#FF9F0A' }}>{poseScore}%</span>
            </div>
          )}

          {/* Siri-style conversation overlay — dims the camera & shows the orb
              while the user is talking to the coach or the coach is responding. */}
          <AnimatePresence>
            {(voiceActive || voiceSpeaking) && (
              <motion.div
                key="convo"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
                style={{
                  position: 'absolute', inset: 0, zIndex: 5,
                  background: 'radial-gradient(ellipse at center, rgba(0,0,0,0.55), rgba(0,0,0,0.85))',
                  backdropFilter: 'blur(8px)',
                  display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                  gap: '20px', padding: '20px',
                }}
              >
                <SiriOrb size={150} state={orbState} color={workout.color} />
                <div style={{ textAlign: 'center', maxWidth: '90%' }}>
                  <p style={{ fontSize: '11px', color: 'rgba(235,235,245,0.55)', fontWeight: '700', letterSpacing: '1.2px', textTransform: 'uppercase', marginBottom: '8px' }}>
                    {voiceSpeaking ? 'Coach is speaking' : voiceActive ? 'Listening…' : ''}
                  </p>
                  {transcript && (
                    <p style={{ fontSize: '20px', color: '#fff', fontWeight: '700', lineHeight: 1.3, letterSpacing: '-0.2px' }}>
                      “{transcript}”
                    </p>
                  )}
                  {!transcript && voiceActive && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', alignItems: 'center' }}>
                      <p style={{ fontSize: '15px', color: '#fff', fontWeight: '600' }}>
                        Tell me what hurts — or give a command.
                      </p>
                      <p style={{ fontSize: '12px', color: 'rgba(235,235,245,0.55)', fontWeight: '500' }}>
                        "I have neck pain"  ·  "my back hurts"  ·  "skip"  ·  "status"
                      </p>
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Get-ready countdown overlay — giant pulse synced with spoken cue */}
          {phase === 'getReady' && (
            <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 4, pointerEvents: 'none' }}>
              <AnimatePresence mode="wait">
                <motion.div
                  key={countdown}
                  initial={{ scale: 0.4, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 1.6, opacity: 0 }}
                  transition={{ duration: 0.5, ease: 'easeOut' }}
                  style={{
                    fontSize: '180px', fontWeight: '900', lineHeight: 1,
                    color: workout.color, textShadow: `0 0 40px ${workout.color}99, 0 0 80px ${workout.color}55`,
                    fontVariantNumeric: 'tabular-nums',
                  }}
                >
                  {countdown > 0 ? countdown : 'GO!'}
                </motion.div>
              </AnimatePresence>
            </div>
          )}

          {/* Voice-guided cue — HUGE banner below the pills so nothing overlaps.
              Full-width, designed to read at arm's length / across the room. */}
          {guidedStep && (
            <div style={{
              position: 'absolute', top: 48, left: 8, right: 8,
              background: `linear-gradient(135deg, ${workout.color}F0, ${workout.color}B0)`,
              borderRadius: '18px', padding: '14px 20px',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '14px',
              boxShadow: `0 8px 40px ${workout.color}88, inset 0 1px 0 rgba(255,255,255,0.25)`,
              zIndex: 4,
            }}>
              <AnimatePresence mode="wait">
                <motion.div
                  key={`${guidedStep.label}`}
                  initial={{ opacity: 0, scale: 0.7, y: -8 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.7, y: 8 }}
                  transition={{ duration: 0.25, ease: 'easeOut' }}
                  style={{ display: 'flex', alignItems: 'center', gap: '12px' }}
                >
                  <span style={{ fontSize: '44px', color: '#fff', lineHeight: 1, textShadow: '0 2px 12px rgba(0,0,0,0.35)' }}>{guidedStep.icon}</span>
                  <span style={{ fontSize: '36px', color: '#fff', fontWeight: '900', letterSpacing: '-0.5px', textShadow: '0 2px 12px rgba(0,0,0,0.45)', textTransform: 'uppercase' }}>
                    {guidedStep.say || guidedStep.label}
                  </span>
                </motion.div>
              </AnimatePresence>
            </div>
          )}

          {/* Position feedback — bottom-left, stacked above rep counter row */}
          {formFeedback && (
            <div style={{
              position: 'absolute', bottom: 12, left: 12, right: 150,
              background: 'rgba(0,0,0,0.82)', backdropFilter: 'blur(8px)',
              borderRadius: '14px', padding: '10px 16px',
              fontSize: '15px', fontWeight: '700', color: '#fff', zIndex: 3,
              lineHeight: 1.3,
            }}>
              {formFeedback}
            </div>
          )}

          {/* Rep counter — bottom-right, huge for at-distance reading */}
          <div style={{
            position: 'absolute', bottom: 12, right: 12,
            background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(10px)',
            borderRadius: '20px', padding: '12px 20px',
            border: `2px solid ${workout.color}99`,
            display: 'flex', flexDirection: 'column', alignItems: 'center',
            minWidth: '130px', zIndex: 3,
            boxShadow: `0 6px 24px ${workout.color}55`,
          }}>
            <span style={{ fontSize: '13px', color: 'rgba(255,255,255,0.7)', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '2px' }}>
              {currentEx.type === 'hold' ? 'Hold' : 'Reps'}
            </span>
            {currentEx.type === 'hold' ? (
              <span style={{ fontSize: '64px', fontWeight: '900', color: holdLeft <= 5 ? '#FF453A' : workout.color, lineHeight: 1, fontVariantNumeric: 'tabular-nums', textShadow: `0 2px 16px ${workout.color}66` }}>
                {holdLeft}<span style={{ fontSize: '24px' }}>s</span>
              </span>
            ) : (
              <motion.span key={repCount} animate={{ scale: poseFlash ? [1, 1.35, 1] : 1 }} transition={{ duration: 0.3 }}
                style={{ fontSize: '64px', fontWeight: '900', color: workout.color, lineHeight: 1, fontVariantNumeric: 'tabular-nums', textShadow: `0 2px 16px ${workout.color}66` }}>
                {repCount}<span style={{ fontSize: '22px', color: 'rgba(255,255,255,0.5)', fontWeight: '700' }}> /{currentEx.reps}</span>
              </motion.span>
            )}
          </div>
        </div>
      </div>

      {/* Big action bar — sized for phone-at-distance tap targets.
          Three primary actions only (Pause/Resume, Skip, End); mic+TTS toggles
          stay small on the right since they're set-and-forget. */}
      <BigActionBar
        color={workout.color}
        paused={paused}
        onPause={handlePause}
        onResume={handleResume}
        onSkip={handleSkip}
        onEnd={handleEnd}
        listening={listening}
        ttsEnabled={ttsEnabled}
        supported={supported}
        onToggleListening={toggleListening}
        onToggleTts={toggleTts}
      />
    </motion.div>
  );
}

// ── Canvas drawing functions ──────────────────────────────

/**
 * Exponential-moving-average smoothing of keypoints between frames.
 * Cuts the frame-to-frame jitter so the skeleton sits steadily on the body.
 * A confident point (high score) snaps faster; a shaky/low-score point eases
 * in gently. A point that jumps a long way (genuine fast movement) also snaps
 * quickly so the overlay never lags behind real motion.
 */
function smoothKeypoints(prev, next) {
  if (!prev || prev.length !== next.length) return next.map((p) => ({ ...p }));
  return next.map((p, i) => {
    const q = prev[i];
    if (!q || p.score < 0.2) return { ...p };
    const dist = Math.hypot(p.x - q.x, p.y - q.y);
    // Base responsiveness scales with confidence; large jumps override smoothing.
    let alpha = 0.35 + 0.4 * Math.min(1, p.score);
    if (dist > 60) alpha = 0.85;
    return {
      ...p,
      x: q.x + (p.x - q.x) * alpha,
      y: q.y + (p.y - q.y) * alpha,
    };
  });
}

function drawFrame(canvas, video, keypoints) {
  const ctx = canvas.getContext('2d');
  const vw = video.videoWidth, vh = video.videoHeight;
  if (!vw || !vh) return;

  // Match canvas drawing buffer to displayed CSS size so skeleton aligns 1:1
  // with the visible camera region rather than the raw video resolution.
  // Scale the backing store by devicePixelRatio so lines stay crisp on retina
  // displays instead of looking soft/blurry over the body.
  const rect = canvas.getBoundingClientRect();
  const cw = Math.max(1, Math.round(rect.width)) || vw;
  const ch = Math.max(1, Math.round(rect.height)) || vh;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  if (canvas.width !== Math.round(cw * dpr) || canvas.height !== Math.round(ch * dpr)) {
    canvas.width = Math.round(cw * dpr);
    canvas.height = Math.round(ch * dpr);
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);  // draw in CSS pixels, render at device resolution
  ctx.clearRect(0, 0, cw, ch);

  // object-fit: cover transform — same crop the <video> element applies.
  // Project a keypoint (vx, vy) in video pixels → (x, y) in displayed pixels.
  const scale = Math.max(cw / vw, ch / vh);
  const offX = (vw * scale - cw) / 2;
  const offY = (vh * scale - ch) / 2;
  const projX = (x) => x * scale - offX;
  const projY = (y) => y * scale - offY;

  // Premium background glow
  const gradient = ctx.createRadialGradient(cw / 2, ch / 2, 0, cw / 2, ch / 2, Math.max(cw, ch));
  gradient.addColorStop(0, 'rgba(255,255,255,0.02)');
  gradient.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, cw, ch);

  // Draw enhanced skeleton connections with glow
  PAIRS.forEach(([a, b]) => {
    const kpA = keypoints[a], kpB = keypoints[b];
    if (kpA?.score > 0.35 && kpB?.score > 0.35) {
      const alpha = Math.min(kpA.score, kpB.score);
      const ax = projX(kpA.x), ay = projY(kpA.y);
      const bx = projX(kpB.x), by = projY(kpB.y);

      // Glow effect — subtle, to avoid making the line look fat/offset
      ctx.globalAlpha = alpha * 0.25;
      ctx.strokeStyle = getConnectionColor(a, b);
      ctx.lineWidth = Math.max(8, cw * 0.016);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(bx, by);
      ctx.stroke();

      // Main line — bright and precise
      ctx.globalAlpha = alpha * 0.95;
      ctx.strokeStyle = getConnectionColor(a, b);
      ctx.lineWidth = Math.max(3, cw * 0.006);
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(bx, by);
      ctx.stroke();
    }
  });

  // Draw premium keypoints
  keypoints.forEach((pt, idx) => {
    if (pt.score > 0.35) {
      const size = idx === 11 || idx === 12 ? Math.max(10, cw * 0.016) : Math.max(7, cw * 0.011);
      const px = projX(pt.x), py = projY(pt.y);

      ctx.globalAlpha = pt.score * 0.4;
      ctx.fillStyle = getKeypointColor(pt.name);
      ctx.beginPath();
      ctx.arc(px, py, size * 1.3, 0, Math.PI * 2);
      ctx.fill();

      // Main joint
      ctx.globalAlpha = pt.score;
      if (idx === 11 || idx === 12) {
        // Premium hip highlighting
        ctx.fillStyle = '#30D158';
        ctx.shadowColor = '#30D158';
        ctx.shadowBlur = Math.max(8, cw * 0.015);
      } else {
        ctx.fillStyle = '#fff';
        ctx.shadowColor = getKeypointColor(pt.name);
        ctx.shadowBlur = Math.max(4, cw * 0.008);
      }
      ctx.beginPath();
      ctx.arc(px, py, size, 0, Math.PI * 2);
      ctx.fill();

      // Inner highlight
      if (pt.score > 0.6) {
        ctx.globalAlpha = pt.score * 0.6;
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(px - size * 0.3, py - size * 0.3, size * 0.4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  });

  ctx.globalAlpha = 1;
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
}

function drawPositionGuide(canvas, video) {
  if (!canvas || !video || video.videoWidth === 0) return;
  const ctx = canvas.getContext('2d');
  // Match the buffer to displayed size so the silhouette guide sits at the
  // visible center, not the raw video resolution.
  const rect = canvas.getBoundingClientRect();
  const vw = Math.max(1, Math.round(rect.width)) || video.videoWidth;
  const vh = Math.max(1, Math.round(rect.height)) || video.videoHeight;
  if (canvas.width !== vw || canvas.height !== vh) {
    canvas.width = vw;
    canvas.height = vh;
  }
  ctx.clearRect(0, 0, vw, vh);

  // Premium background gradient
  const gradient = ctx.createRadialGradient(vw / 2, vh / 2, 0, vw / 2, vh / 2, Math.max(vw, vh));
  gradient.addColorStop(0, 'rgba(100,200,255,0.05)');
  gradient.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, vw, vh);

  const cx = vw / 2, cy = vh / 2;

  // Draw premium ghost silhouette
  ctx.strokeStyle = 'rgba(100,200,255,0.3)';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Head
  ctx.beginPath();
  ctx.arc(cx, cy * 0.25, vh * 0.07, 0, Math.PI * 2);
  ctx.stroke();

  // Torso
  ctx.beginPath();
  ctx.moveTo(cx, cy * 0.33);
  ctx.lineTo(cx, cy * 0.62);
  ctx.stroke();

  // Hips highlight
  ctx.strokeStyle = 'rgba(48,209,88,0.4)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx - vw * 0.08, cy * 0.62);
  ctx.lineTo(cx + vw * 0.08, cy * 0.62);
  ctx.stroke();

  // Arms
  ctx.strokeStyle = 'rgba(100,200,255,0.3)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx, cy * 0.38);
  ctx.lineTo(cx - vw * 0.15, cy * 0.55);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx, cy * 0.38);
  ctx.lineTo(cx + vw * 0.15, cy * 0.55);
  ctx.stroke();

  // Legs
  ctx.beginPath();
  ctx.moveTo(cx - vw * 0.06, cy * 0.62);
  ctx.lineTo(cx - vw * 0.08, vh * 0.88);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx + vw * 0.06, cy * 0.62);
  ctx.lineTo(cx + vw * 0.08, vh * 0.88);
  ctx.stroke();

  // Text hint with premium styling
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  ctx.font = `${Math.max(16, vw * 0.024)}px -apple-system, sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillText('📹 Stand back so your full body is visible', cx, vh * 0.94);

  ctx.fillStyle = 'rgba(100,200,255,0.4)';
  ctx.font = `${Math.max(12, vw * 0.018)}px -apple-system, sans-serif`;
  ctx.fillText('Center your hips in frame', cx, vh * 0.98);
}

function getConnectionColor(a, b) {
  if ([5,6,7,8,9,10].includes(a) || [5,6,7,8,9,10].includes(b)) return '#0A84FF'; // arms/shoulders - blue
  if ([11,12].includes(a) || [11,12].includes(b)) return '#BF5AF2'; // hips - purple
  if ([13,14,15,16].includes(a) || [13,14,15,16].includes(b)) return '#30D158'; // legs - green
  return '#FF9F0A'; // torso - orange
}

function getKeypointColor(name) {
  if (!name) return '#FF9F0A';
  if (name.includes('shoulder') || name.includes('elbow') || name.includes('wrist')) return '#0A84FF';
  if (name.includes('hip')) return '#BF5AF2';
  if (name.includes('knee') || name.includes('ankle')) return '#30D158';
  return '#FF9F0A';
}

function calcVisibilityScore(keypoints) {
  const key = [5,6,7,8,11,12,13,14,15,16];
  const visible = key.filter(i => keypoints[i]?.score > 0.4).length;
  return Math.round((visible / key.length) * 100);
}

function detectPalmGesture(keypoints) {
  try {
    // Keypoints: 9,10=wrists, 7,8=elbows
    const leftWrist = keypoints[9];
    const rightWrist = keypoints[10];

    if (!leftWrist || !rightWrist || !leftWrist.score || !rightWrist.score || leftWrist.score < 0.4 || rightWrist.score < 0.4) {
      return null; // not visible
    }

    // Palm up = wrist higher than elbow (in image coords, lower y = higher)
    const leftElbow = keypoints[7];
    const rightElbow = keypoints[8];

    if (!leftElbow || !rightElbow) return null;

    const leftPalmUp = leftWrist.y < leftElbow.y;
    const rightPalmUp = rightWrist.y < rightElbow.y;

    if (leftPalmUp && rightPalmUp) return 'palm_up'; // both palms up = start
    if (!leftPalmUp && !rightPalmUp) return 'palm_down'; // both down = stop
    return null;
  } catch (e) {
    console.warn('Palm gesture detection error:', e);
    return null;
  }
}

function detectHipMotion(currentKP, prevKP) {
  if (!prevKP) return 0;
  // Hips: 11=left, 12=right
  const leftHip = currentKP[11], rightHip = currentKP[12];
  const prevLeftHip = prevKP[11], prevRightHip = prevKP[12];

  if (!leftHip || !rightHip || !prevLeftHip || !prevRightHip) return 0;
  if (leftHip.score < 0.3 || rightHip.score < 0.3) return 0;

  const leftDist = Math.sqrt((leftHip.x - prevLeftHip.x) ** 2 + (leftHip.y - prevLeftHip.y) ** 2);
  const rightDist = Math.sqrt((rightHip.x - prevRightHip.x) ** 2 + (rightHip.y - prevRightHip.y) ** 2);

  return (leftDist + rightDist) / 2;
}

function getPositionFeedback(keypoints, source) {
  if (!keypoints || keypoints.length < 16 || !source) return '';
  // Accept either a <video> (uses intrinsic videoWidth/Height — matches keypoint coords)
  // or a <canvas>. Keypoints from MoveNet are in source-image pixel space.
  const w = source.videoWidth || source.width;
  const h = source.videoHeight || source.height;
  if (!w || !h) return '';
  const nose = keypoints[0];
  const leftAnkle = keypoints[15], rightAnkle = keypoints[16];
  const leftShoulder = keypoints[5], rightShoulder = keypoints[6];

  // Check if person is centered horizontally
  if (nose?.score > 0.4) {
    if (nose.x < w * 0.25) return '← Move right';
    if (nose.x > w * 0.75) return '→ Move left';
  }
  // Check if ankles visible (too close = cut off at bottom)
  if (leftAnkle?.score < 0.3 && rightAnkle?.score < 0.3) return '↑ Step back — feet not visible';
  // Check if too far away (shoulders barely visible)
  if (leftShoulder?.score > 0.4 && rightShoulder?.score > 0.4) {
    const shoulderWidth = Math.abs(rightShoulder.x - leftShoulder.x);
    if (shoulderWidth < w * 0.15) return '↔ Step closer';
  }
  return ''; // good position
}

// ── Sub-components ────────────────────────────────────────

function VoiceStatusPill({ listening, ttsEnabled, color }) {
  const active = listening || ttsEnabled;
  const label = listening ? 'LISTENING' : (ttsEnabled ? 'VOICE ON' : 'VOICE OFF');
  const dotColor = listening ? '#FF453A' : (ttsEnabled ? color : 'rgba(235,235,245,0.4)');
  return (
    <div
      aria-live="polite"
      style={{
        display: 'inline-flex', alignItems: 'center', gap: '5px',
        background: active ? `${dotColor}22` : 'rgba(120,120,128,0.18)',
        border: `1px solid ${active ? dotColor + '77' : 'rgba(84,84,88,0.4)'}`,
        borderRadius: '100px', padding: '3px 9px',
      }}
    >
      <span style={{
        width: '7px', height: '7px', borderRadius: '50%',
        background: dotColor,
        animation: listening ? 'glowPulse 1s ease infinite' : 'none',
        boxShadow: listening ? `0 0 8px ${dotColor}` : 'none',
      }} />
      <span style={{ fontSize: '10px', fontWeight: '800', color: active ? dotColor : 'rgba(235,235,245,0.55)', letterSpacing: '0.4px' }}>
        {label}
      </span>
    </div>
  );
}

/**
 * Animated equalizer ("treble") bars — a persistent voice indicator that makes
 * the ongoing voice interaction visible. Idles with a gentle ripple; jumps to a
 * tall, fast dance while the coach is speaking or actively listening.
 */
function VoiceWave({ color = '#30D158', state = 'live' }) {
  const speaking = state === 'speaking';
  const listening = state === 'listening';
  const loading = state === 'loading';
  const lively = speaking || listening;
  // Per-bar peak heights (px) and animation speeds tuned per state.
  const peaks = lively ? [16, 22, 12, 20, 14] : loading ? [10, 13, 9, 12, 10] : [7, 11, 6, 10, 8];
  const lows = lively ? [5, 6, 4, 6, 5] : [4, 5, 3, 5, 4];
  const dur = speaking ? 0.42 : listening ? 0.55 : loading ? 0.7 : 0.95;
  const barColor = listening ? '#FF453A' : color;
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '3px', height: '22px' }} aria-hidden>
      {peaks.map((peak, i) => (
        <motion.span
          key={i}
          animate={{ height: [lows[i], peak, lows[i]] }}
          transition={{ duration: dur, repeat: Infinity, ease: 'easeInOut', delay: i * 0.09 }}
          style={{ width: '3px', borderRadius: '3px', background: barColor, display: 'block' }}
        />
      ))}
    </div>
  );
}

function BigActionBar({ color, paused, onPause, onResume, onSkip, onEnd, listening, ttsEnabled, supported, onToggleListening, onToggleTts }) {
  const pauseBtn = paused
    ? { label: '▶ Resume', onClick: onResume, bg: `${color}28`, border: `${color}88`, text: color }
    : { label: '⏸ Pause',  onClick: onPause,  bg: 'rgba(255,159,10,0.18)', border: 'rgba(255,159,10,0.6)', text: '#FF9F0A' };
  return (
    <div style={{
      background: `linear-gradient(135deg, ${color}15, rgba(0,0,0,0.4))`,
      border: `1px solid ${color}33`,
      borderRadius: '18px',
      padding: '10px 12px',
      display: 'flex', alignItems: 'center', gap: '10px',
    }}>
      <button onClick={pauseBtn.onClick} style={{
        flex: 1, background: pauseBtn.bg, border: `2px solid ${pauseBtn.border}`,
        color: pauseBtn.text, fontSize: '18px', fontWeight: '900',
        padding: '14px 16px', borderRadius: '14px', cursor: 'pointer',
        letterSpacing: '0.3px', minHeight: '54px',
      }}>{pauseBtn.label}</button>
      <button onClick={onSkip} style={{
        flex: 1, background: 'rgba(120,120,128,0.25)', border: '2px solid rgba(180,180,200,0.4)',
        color: '#fff', fontSize: '18px', fontWeight: '900',
        padding: '14px 16px', borderRadius: '14px', cursor: 'pointer',
        letterSpacing: '0.3px', minHeight: '54px',
      }}>Skip →</button>
      <button onClick={onEnd} style={{
        flex: '0 0 auto', background: 'rgba(255,69,58,0.18)', border: '2px solid rgba(255,69,58,0.55)',
        color: '#FF453A', fontSize: '17px', fontWeight: '900',
        padding: '14px 18px', borderRadius: '14px', cursor: 'pointer',
        letterSpacing: '0.3px', minHeight: '54px',
      }}>End</button>
      {/* Tiny set-and-forget toggles — kept available but visually de-emphasized */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
        {supported.stt && (
          <button onClick={onToggleListening} aria-label={listening ? 'Mute mic' : 'Enable mic'} style={{
            background: listening ? '#FF453A22' : 'rgba(120,120,128,0.2)',
            border: `1px solid ${listening ? '#FF453A66' : 'rgba(84,84,88,0.4)'}`,
            color: listening ? '#FF453A' : 'rgba(235,235,245,0.7)',
            fontSize: '14px', padding: '4px 8px', borderRadius: '100px', cursor: 'pointer',
          }}>{listening ? '🎙' : '🔇'}</button>
        )}
        {supported.tts && (
          <button onClick={onToggleTts} aria-label={ttsEnabled ? 'Mute coach' : 'Unmute coach'} style={{
            background: ttsEnabled ? `${color}25` : 'rgba(120,120,128,0.2)',
            border: `1px solid ${ttsEnabled ? color + '66' : 'rgba(84,84,88,0.4)'}`,
            color: ttsEnabled ? color : 'rgba(235,235,245,0.7)',
            fontSize: '14px', padding: '4px 8px', borderRadius: '100px', cursor: 'pointer',
          }}>{ttsEnabled ? '🔊' : '🔇'}</button>
        )}
      </div>
    </div>
  );
}

function VoiceCommandHints({ listening, ttsEnabled, supported, color, onToggleListening, onToggleTts, onSpeakNow, onSkip, onEnd }) {
  return (
    <div style={{
      background: `linear-gradient(135deg, ${color}18, rgba(0,0,0,0.4))`,
      border: `1px solid ${color}33`,
      borderRadius: '14px',
      padding: '8px 10px',
      display: 'flex', flexDirection: 'column', gap: '6px',
    }}>
      {/* Voice commands the user can say — Siri-style wake phrasing */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap', minHeight: '22px' }}>
        <span style={{ fontSize: '10px', color: color, fontWeight: '800', letterSpacing: '0.6px', textTransform: 'uppercase' }}>
          🎙 Say “Hey Coach”:
        </span>
        {['I have neck pain', 'my back hurts', 'pause', 'resume', 'skip', 'previous', 'status', 'end'].map(t => (
          <span key={t} style={{
            fontSize: '11px', fontWeight: '700', color: '#fff',
            background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.12)',
            borderRadius: '100px', padding: '2px 8px',
          }}>{t}</span>
        ))}
      </div>
      {/* Compact action row — only essentials remain as buttons */}
      <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
        {supported.stt && (
          <button onClick={onToggleListening} aria-label={listening ? 'Pause mic' : 'Enable mic'} style={{
            display: 'inline-flex', alignItems: 'center', gap: '5px',
            background: listening ? '#FF453A22' : 'rgba(120,120,128,0.2)',
            border: `1px solid ${listening ? '#FF453A66' : 'rgba(84,84,88,0.4)'}`,
            color: listening ? '#FF453A' : 'rgba(235,235,245,0.7)',
            fontSize: '12px', fontWeight: '700', padding: '7px 12px', borderRadius: '100px', cursor: 'pointer', minHeight: '34px',
          }}>
            {listening ? '🎙 On' : '🎙 Off'}
          </button>
        )}
        {supported.tts && (
          <button onClick={onToggleTts} aria-label={ttsEnabled ? 'Mute coach' : 'Unmute coach'} style={{
            display: 'inline-flex', alignItems: 'center', gap: '5px',
            background: ttsEnabled ? `${color}25` : 'rgba(120,120,128,0.2)',
            border: `1px solid ${ttsEnabled ? color + '66' : 'rgba(84,84,88,0.4)'}`,
            color: ttsEnabled ? color : 'rgba(235,235,245,0.7)',
            fontSize: '12px', fontWeight: '700', padding: '7px 12px', borderRadius: '100px', cursor: 'pointer', minHeight: '34px',
          }}>
            {ttsEnabled ? '🔊' : '🔇'}
          </button>
        )}
        {supported.tts && (
          <button onClick={onSpeakNow} aria-label="Test voice" style={{
            background: 'rgba(120,120,128,0.2)', border: '1px solid rgba(84,84,88,0.4)', color: 'rgba(235,235,245,0.8)',
            fontSize: '12px', fontWeight: '700', padding: '7px 12px', borderRadius: '100px', cursor: 'pointer', minHeight: '34px',
          }}>
            🔉
          </button>
        )}
        <button onClick={onSkip} style={{
          marginLeft: 'auto',
          background: 'rgba(120,120,128,0.22)', border: '1px solid rgba(84,84,88,0.45)', color: '#fff',
          fontSize: '12px', fontWeight: '700', padding: '7px 14px', borderRadius: '100px', cursor: 'pointer', minHeight: '34px',
        }}>Skip →</button>
        <button onClick={onEnd} style={{
          background: 'rgba(255,69,58,0.18)', border: '1px solid rgba(255,69,58,0.5)', color: '#FF453A',
          fontSize: '12px', fontWeight: '700', padding: '7px 14px', borderRadius: '100px', cursor: 'pointer', minHeight: '34px',
        }}>End</button>
      </div>
    </div>
  );
}

function CameraView({ videoRef, canvasRef, color, cameraReady, isLive, flash }) {
  return (
    <div style={{
      position: 'relative', borderRadius: '20px', overflow: 'hidden',
      background: '#0A0A0A',
      // Phone-portrait: tall camera that fills more of the screen.
      // Use min(3/4, 70vh) so it doesn't push the controls below the fold on short screens.
      aspectRatio: '3/4',
      maxHeight: '68vh',
      width: '100%',
      border: `2px solid ${flash ? color : cameraReady ? color + '55' : 'rgba(84,84,88,0.35)'}`,
      boxShadow: cameraReady ? `0 8px 32px ${color}25, inset 0 0 0 1px rgba(255,255,255,0.04)` : 'none',
      transition: 'border-color 0.15s, box-shadow 0.3s',
    }}>
      <video ref={videoRef} autoPlay muted playsInline
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          objectFit: 'contain',   // contain so the skeleton overlay aligns with the visible video pixels
          transform: 'scaleX(-1)',
          display: 'block',
          backgroundColor: '#000',
        }}
      />
      <canvas ref={canvasRef}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'contain',
          pointerEvents: 'none',
          transform: 'scaleX(-1)',
          zIndex: 2
        }}
      />
      {!cameraReady && (
        <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '10px', background: '#0A0A0A' }}>
          <span style={{ fontSize: '36px' }}>📷</span>
          <span style={{ fontSize: '14px', fontWeight: '600', color: '#fff' }}>Camera access needed</span>
          <span style={{ fontSize: '12px', color: 'rgba(235,235,245,0.4)', textAlign: 'center', maxWidth: '220px', lineHeight: '1.5' }}>
            Click the camera icon in your browser's address bar and allow access
          </span>
        </div>
      )}
      {isLive && cameraReady && (
        <div style={{ position: 'absolute', top: 10, left: 10, background: 'rgba(0,0,0,0.65)', backdropFilter: 'blur(8px)', borderRadius: '100px', padding: '4px 10px', display: 'flex', alignItems: 'center', gap: '5px' }}>
          <div style={{ width: '5px', height: '5px', borderRadius: '50%', background: '#FF453A', animation: 'glowPulse 1s ease infinite' }} />
          <span style={{ fontSize: '10px', fontWeight: '600', color: '#fff', letterSpacing: '0.3px' }}>LIVE</span>
        </div>
      )}
    </div>
  );
}

function VoiceBar({ ttsEnabled, toggleTts, speakNow, currentExName, listening, toggleListening, supported, color }) {
  if (!supported.tts && !supported.stt) return null;
  return (
    <div style={{
      marginTop: '10px',
      display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center',
    }}>
      {supported.tts && (
        <button
          onClick={toggleTts}
          aria-label={ttsEnabled ? 'Mute coach voice' : 'Unmute coach voice'}
          style={{
            display: 'inline-flex', alignItems: 'center', gap: '6px',
            background: ttsEnabled ? `${color}25` : 'rgba(120,120,128,0.18)',
            border: `1px solid ${ttsEnabled ? color + '55' : 'rgba(84,84,88,0.4)'}`,
            color: ttsEnabled ? color : 'rgba(235,235,245,0.55)',
            fontSize: '13px', fontWeight: '700', letterSpacing: '0.3px',
            padding: '8px 14px', borderRadius: '100px', cursor: 'pointer',
            minHeight: '40px',
          }}
        >
          {ttsEnabled ? '🔊' : '🔇'} Coach
        </button>
      )}
      {supported.tts && (
        <button
          onClick={() => speakNow(`Testing voice. Next exercise: ${currentExName || 'ready'}`)}
          aria-label="Test voice"
          style={{
            display: 'inline-flex', alignItems: 'center', gap: '6px',
            background: 'rgba(120,120,128,0.18)',
            border: '1px solid rgba(84,84,88,0.4)',
            color: 'rgba(235,235,245,0.8)',
            fontSize: '13px', fontWeight: '700',
            padding: '8px 14px', borderRadius: '100px', cursor: 'pointer',
            minHeight: '40px',
          }}
        >
          🔉 Test
        </button>
      )}
      {supported.stt && (
        <button
          onClick={toggleListening}
          aria-label={listening ? 'Stop voice commands' : 'Start voice commands'}
          style={{
            display: 'inline-flex', alignItems: 'center', gap: '6px',
            background: listening ? '#FF453A22' : 'rgba(120,120,128,0.18)',
            border: `1px solid ${listening ? '#FF453A77' : 'rgba(84,84,88,0.4)'}`,
            color: listening ? '#FF453A' : 'rgba(235,235,245,0.55)',
            fontSize: '13px', fontWeight: '700', letterSpacing: '0.3px',
            padding: '8px 14px', borderRadius: '100px', cursor: 'pointer',
            minHeight: '40px',
          }}
        >
          {listening ? '🎙 Listening…' : '🎙 Voice cmds'}
        </button>
      )}
      {listening && (
        <span style={{ fontSize: '11px', color: 'rgba(235,235,245,0.55)', width: '100%', marginTop: '2px' }}>
          Say <b>“skip”</b>, <b>“next”</b>, <b>“end”</b>, <b>“mute”</b>, <b>“repeat”</b>, <b>“pause”</b>, or <b>“resume”</b>
        </span>
      )}
    </div>
  );
}

function WorkoutProgress({ exercises, exIdx, color, phase }) {
  return (
    <div style={{ display: 'flex', gap: '4px' }}>
      {exercises.map((_, i) => (
        <div key={i} style={{
          flex: 1, height: '3px', borderRadius: '100px',
          background: i < exIdx ? color : i === exIdx ? `${color}55` : 'rgba(120,120,128,0.2)',
          transition: 'background 0.3s ease',
        }} />
      ))}
    </div>
  );
}

function ElapsedPill({ totalTime, color }) {
  return (
    <div style={{ marginTop: '10px', display: 'flex', justifyContent: 'center' }}>
      <span style={{ fontSize: '13px', color, fontWeight: '600', fontVariantNumeric: 'tabular-nums', background: `${color}15`, borderRadius: '100px', padding: '4px 12px', border: `1px solid ${color}25` }}>
        {Math.floor(totalTime / 60)}:{String(totalTime % 60).padStart(2, '0')}
      </span>
    </div>
  );
}

function CountdownRing({ value, total, color, size = 96 }) {
  const r = size * 0.42, circ = 2 * Math.PI * r;
  return (
    <div style={{ position: 'relative', width: size, height: size }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={size/2} cy={size/2} r={r} stroke="rgba(120,120,128,0.2)" strokeWidth="5" fill="none" />
        <motion.circle cx={size/2} cy={size/2} r={r} stroke={color} strokeWidth="5" fill="none" strokeLinecap="round"
          animate={{ strokeDasharray: `${circ * (value / total)} ${circ}` }} transition={{ duration: 0.9, ease: 'linear' }}
        />
      </svg>
      <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <span style={{ fontSize: size * 0.38, fontWeight: '700', color }}>{value}</span>
      </div>
    </div>
  );
}

function RestRing({ seconds, total, color }) {
  const r = 50, circ = 2 * Math.PI * r;
  return (
    <div style={{ position: 'relative', width: 120, height: 120 }}>
      <svg width="120" height="120" style={{ transform: 'rotate(-90deg)' }}>
        <circle cx="60" cy="60" r={r} stroke="rgba(120,120,128,0.18)" strokeWidth="6" fill="none" />
        <motion.circle cx="60" cy="60" r={r} stroke={color} strokeWidth="6" fill="none" strokeLinecap="round"
          animate={{ strokeDasharray: `${circ * (seconds / total)} ${circ}` }} transition={{ duration: 0.9, ease: 'linear' }}
        />
      </svg>
      <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ fontSize: '34px', fontWeight: '700', color, fontVariantNumeric: 'tabular-nums' }}>{seconds}</div>
        <div style={{ fontSize: '11px', color: 'rgba(235,235,245,0.4)', fontWeight: '500' }}>seconds</div>
      </div>
    </div>
  );
}
