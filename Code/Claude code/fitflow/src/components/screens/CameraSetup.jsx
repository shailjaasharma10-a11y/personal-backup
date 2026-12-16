import { useEffect, useRef, useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { useWorkoutStore } from '../../store/workoutStore';
import Button from '../common/Button';
import BodyMap from '../ui/BodyMap';
import { workoutData } from '../../utils/tokens';
import { acquireCamera } from '../../hooks/useCamera';
import { usePoseDetection } from '../../hooks/usePoseDetection';

const tips = [
  { icon: '👤', text: 'Full body visible (head to feet)' },
  { icon: '📏', text: 'Stand 5–7 feet from camera' },
  { icon: '💡', text: 'Good, even lighting' },
  { icon: '🧹', text: 'Clear space around you' },
];

// MoveNet skeleton pairs for overlay
const PAIRS = [[5,7],[7,9],[6,8],[8,10],[5,6],[5,11],[6,12],[11,12],[11,13],[13,15],[12,14],[14,16]];

// Keypoints to check for visibility: shoulders(5,6), hips(11,12), ankles(15,16)
const VISIBILITY_KPS = [5, 6, 11, 12, 15, 16];

function sampleBrightness(video) {
  if (!video || video.readyState < 2 || video.videoWidth === 0) return null;
  const offscreen = document.createElement('canvas');
  offscreen.width = 32;
  offscreen.height = 32;
  const ctx = offscreen.getContext('2d');
  ctx.drawImage(video, 0, 0, 32, 32);
  const data = ctx.getImageData(0, 0, 32, 32).data;
  let sum = 0;
  for (let i = 0; i < data.length; i += 4) {
    // Perceived brightness: 0.299R + 0.587G + 0.114B
    sum += 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
  }
  return sum / (32 * 32);
}

function drawSkeleton(canvas, video, keypoints) {
  if (!canvas || !video || video.videoWidth === 0) return;
  const ctx = canvas.getContext('2d');
  const vw = video.videoWidth;
  const vh = video.videoHeight;
  canvas.width = vw;
  canvas.height = vh;
  ctx.clearRect(0, 0, vw, vh);

  PAIRS.forEach(([a, b]) => {
    const kpA = keypoints[a], kpB = keypoints[b];
    if (kpA?.score > 0.35 && kpB?.score > 0.35) {
      ctx.globalAlpha = Math.min(kpA.score, kpB.score) * 0.9;
      ctx.strokeStyle = '#30D158';
      ctx.lineWidth = Math.max(2, vw * 0.003);
      ctx.beginPath();
      ctx.moveTo(kpA.x, kpA.y);
      ctx.lineTo(kpB.x, kpB.y);
      ctx.stroke();
    }
  });

  keypoints.forEach(pt => {
    if (pt.score > 0.35) {
      ctx.globalAlpha = pt.score;
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, Math.max(4, vw * 0.007), 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#30D158';
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, Math.max(2.5, vw * 0.004), 0, Math.PI * 2);
      ctx.fill();
    }
  });
  ctx.globalAlpha = 1;
}

function StatusBadge({ status }) {
  const map = {
    pass:  { bg: '#30D15820', border: '#30D15840', color: '#30D158', label: '✓ Good' },
    warn:  { bg: '#FF9F0A20', border: '#FF9F0A40', color: '#FF9F0A', label: '⚠ Warn' },
    fail:  { bg: '#FF453A20', border: '#FF453A40', color: '#FF453A', label: '✕ Poor' },
    info:  { bg: 'rgba(120,120,128,0.12)', border: 'rgba(120,120,128,0.25)', color: 'rgba(235,235,245,0.5)', label: '— —' },
  };
  const s = map[status] || map.info;
  return (
    <span style={{
      fontSize: '11px', fontWeight: '600', letterSpacing: '0.3px',
      color: s.color, background: s.bg,
      border: `1px solid ${s.border}`,
      borderRadius: '100px', padding: '2px 9px',
    }}>
      {s.label}
    </span>
  );
}

function CheckRow({ icon, label, detail, status }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '11px 14px' }}>
      <span style={{ fontSize: '16px', width: '20px', textAlign: 'center', flexShrink: 0 }}>{icon}</span>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: '13px', fontWeight: '600', color: '#fff', marginBottom: '1px' }}>{label}</div>
        {detail && <div style={{ fontSize: '11px', color: 'rgba(235,235,245,0.45)', lineHeight: 1.4 }}>{detail}</div>}
      </div>
      <StatusBadge status={status} />
    </div>
  );
}

export default function CameraSetup() {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const animFrameRef = useRef(null);
  const streamRef = useRef(null);

  const setScreen = useWorkoutStore((state) => state.setScreen);
  const setIsRunning = useWorkoutStore((state) => state.setIsRunning);
  const workoutType = useWorkoutStore((state) => state.workoutType);

  const { detector, estimatePose } = usePoseDetection();

  const workout = workoutData[workoutType] || workoutData.yoga;

  const [cameraState, setCameraState] = useState('loading'); // loading | ready | denied

  // Live check states
  const [lighting, setLighting] = useState({ status: 'info', detail: 'Analyzing…' });
  const [distance, setDistance] = useState({ status: 'info', detail: 'Waiting for pose…' });
  const [centering, setCentering] = useState({ status: 'info', detail: 'Waiting for pose…' });
  const [visibility, setVisibility] = useState({ status: 'info', detail: '0/6 body parts visible', count: 0 });

  // Camera init
  useEffect(() => {
    let cancelled = false;
    const init = async () => {
      const stream = await acquireCamera();
      if (cancelled) return;
      if (stream && videoRef.current) {
        streamRef.current = stream;
        videoRef.current.srcObject = stream;
        videoRef.current.muted = true;
        videoRef.current.playsInline = true;
        videoRef.current.onloadedmetadata = () => {
          if (!cancelled) { videoRef.current.play(); setCameraState('ready'); }
        };
      } else {
        setCameraState('denied');
      }
    };
    init();
    return () => {
      cancelled = true;
      cancelAnimationFrame(animFrameRef.current);
      // Don't stop the stream here — LiveWorkout will reuse it
    };
  }, []);

  // rAF loop for live checks
  const runChecks = useCallback(async () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || video.readyState < 2 || video.paused || video.videoWidth === 0) return;

    // — Lighting check —
    const brightness = sampleBrightness(video);
    if (brightness !== null) {
      if (brightness < 60) setLighting({ status: 'fail', detail: `Too dark (${Math.round(brightness)}/255) — add more light` });
      else if (brightness > 210) setLighting({ status: 'fail', detail: `Overexposed (${Math.round(brightness)}/255) — reduce light` });
      else setLighting({ status: 'pass', detail: `Brightness ${Math.round(brightness)}/255` });
    }

    // — Pose-based checks —
    if (detector) {
      const poses = await estimatePose(video);
      const kp = poses?.[0]?.keypoints;

      if (kp && kp.length > 0) {
        // Draw skeleton
        drawSkeleton(canvas, video, kp);

        const vw = video.videoWidth;

        // Distance: shoulder width relative to video width
        const ls = kp[5], rs = kp[6];
        if (ls?.score > 0.35 && rs?.score > 0.35) {
          const sw = Math.abs(rs.x - ls.x) / vw;
          if (sw > 0.5) setDistance({ status: 'warn', detail: 'Too close — step back' });
          else if (sw < 0.15) setDistance({ status: 'warn', detail: 'Too far — step closer' });
          else setDistance({ status: 'pass', detail: `Shoulder width ${Math.round(sw * 100)}% of frame` });
        } else {
          setDistance({ status: 'info', detail: 'Step into frame' });
        }

        // Centering: nose x position
        const nose = kp[0];
        if (nose?.score > 0.35) {
          const nx = nose.x / vw;
          if (nx < 0.30) setCentering({ status: 'warn', detail: 'Move right →' });
          else if (nx > 0.70) setCentering({ status: 'warn', detail: '← Move left' });
          else setCentering({ status: 'pass', detail: 'Centered in frame' });
        } else {
          setCentering({ status: 'info', detail: 'Step into frame' });
        }

        // Visibility: count key body parts
        const visCount = VISIBILITY_KPS.filter(i => kp[i]?.score > 0.4).length;
        const visStatus = visCount >= 5 ? 'pass' : visCount >= 3 ? 'warn' : 'fail';
        setVisibility({
          status: visStatus,
          detail: `${visCount}/6 body parts visible${visCount >= 5 ? ' — full body ready' : ''}`,
          count: visCount,
        });
      } else {
        // No pose detected — clear canvas
        if (canvas && canvas.width > 0) {
          const ctx = canvas.getContext('2d');
          ctx.clearRect(0, 0, canvas.width, canvas.height);
        }
        setDistance({ status: 'info', detail: 'Step into frame' });
        setCentering({ status: 'info', detail: 'Step into frame' });
        setVisibility({ status: 'fail', detail: '0/6 body parts visible', count: 0 });
      }
    }
  }, [detector, estimatePose]);

  useEffect(() => {
    if (cameraState !== 'ready') return;
    let active = true;

    const tick = async () => {
      if (!active) return;
      await runChecks();
      if (active) animFrameRef.current = requestAnimationFrame(tick);
    };
    animFrameRef.current = requestAnimationFrame(tick);

    return () => {
      active = false;
      cancelAnimationFrame(animFrameRef.current);
    };
  }, [cameraState, runChecks]);

  const handleStart = () => { setIsRunning(true); setScreen('workout'); };

  const canBegin = lighting.status === 'pass' && visibility.count >= 4;

  return (
    <div style={{ background: '#000', minHeight: '100%' }}>
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.28 }}>
        <p style={{ fontSize: '13px', fontWeight: '600', color: workout.color, textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: '6px' }}>
          {workout.emoji} {workout.label}
        </p>
        <h2 style={{ fontSize: '28px', fontWeight: '700', letterSpacing: '-0.5px', marginBottom: '6px' }}>
          Set up your camera
        </h2>
        <p style={{ fontSize: '15px', color: 'rgba(235,235,245,0.6)', marginBottom: '20px' }}>
          Position yourself fully in frame for accurate pose tracking.
        </p>
      </motion.div>

      {/* Camera preview with canvas overlay */}
      <div style={{
        position: 'relative', width: '100%', maxWidth: '480px', margin: '0 auto',
        aspectRatio: '4/3', background: '#1C1C1E', borderRadius: '16px', overflow: 'hidden',
        marginBottom: '16px',
        border: `1px solid ${cameraState === 'ready' ? (canBegin ? '#30D158' : workout.color) + '60' : 'rgba(84,84,88,0.35)'}`,
      }}>
        <video
          ref={videoRef}
          style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', transform: 'scaleX(-1)' }}
          muted
          playsInline
        />
        <canvas
          ref={canvasRef}
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none', transform: 'scaleX(-1)' }}
        />

        {cameraState === 'loading' && (
          <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: '10px', background: '#000' }}>
            <div style={{ width: '20px', height: '20px', border: `2px solid ${workout.color}`, borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
            <span style={{ fontSize: '13px', color: 'rgba(235,235,245,0.5)' }}>Requesting camera…</span>
          </div>
        )}
        {cameraState === 'denied' && (
          <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: '8px', padding: '20px', textAlign: 'center', background: '#000' }}>
            <span style={{ fontSize: '36px' }}>📷</span>
            <span style={{ fontSize: '15px', fontWeight: '600', color: '#fff' }}>Camera unavailable</span>
            <span style={{ fontSize: '13px', color: 'rgba(235,235,245,0.5)' }}>Allow camera in your browser's address bar, then refresh.</span>
          </div>
        )}
        {cameraState === 'ready' && (
          <div style={{ position: 'absolute', top: 10, right: 10, background: 'rgba(0,0,0,0.65)', backdropFilter: 'blur(8px)', borderRadius: '100px', padding: '4px 10px', display: 'flex', alignItems: 'center', gap: '5px' }}>
            <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#30D158', animation: 'glowPulse 1.5s ease infinite' }} />
            <span style={{ fontSize: '11px', fontWeight: '600', color: '#fff' }}>Live</span>
          </div>
        )}
      </div>

      {/* Live checklist */}
      {cameraState === 'ready' && (
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          style={{ background: '#1C1C1E', borderRadius: '16px', overflow: 'hidden', border: '1px solid rgba(84,84,88,0.35)', marginBottom: '16px' }}
        >
          <div style={{ padding: '10px 14px 4px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: '11px', fontWeight: '600', color: 'rgba(235,235,245,0.4)', textTransform: 'uppercase', letterSpacing: '0.6px' }}>Live checks</span>
            {canBegin && (
              <span style={{ fontSize: '11px', fontWeight: '600', color: '#30D158' }}>✓ Ready</span>
            )}
          </div>

          <CheckRow
            icon="💡"
            label="Lighting"
            detail={lighting.detail}
            status={lighting.status}
          />
          <div style={{ height: '0.5px', background: 'rgba(84,84,88,0.35)', marginLeft: '44px' }} />
          <CheckRow
            icon="📏"
            label="Distance"
            detail={distance.detail}
            status={distance.status}
          />
          <div style={{ height: '0.5px', background: 'rgba(84,84,88,0.35)', marginLeft: '44px' }} />
          <CheckRow
            icon="🎯"
            label="Centering"
            detail={centering.detail}
            status={centering.status}
          />
          <div style={{ height: '0.5px', background: 'rgba(84,84,88,0.35)', marginLeft: '44px' }} />
          <CheckRow
            icon="👁"
            label="Visibility"
            detail={visibility.detail}
            status={visibility.status}
          />
        </motion.div>
      )}

      {/* Two-column: tips + target muscles */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: '12px', marginBottom: '20px', alignItems: 'start' }}>
        <div style={{ background: '#1C1C1E', borderRadius: '16px', overflow: 'hidden', border: '1px solid rgba(84,84,88,0.35)' }}>
          {tips.map((tip, i) => (
            <div key={i}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 16px' }}>
                <span style={{ fontSize: '15px', width: '22px', textAlign: 'center' }}>{tip.icon}</span>
                <span style={{ fontSize: '14px', color: 'rgba(235,235,245,0.8)' }}>{tip.text}</span>
              </div>
              {i < tips.length - 1 && <div style={{ height: '0.5px', background: 'rgba(84,84,88,0.4)', marginLeft: '50px' }} />}
            </div>
          ))}
        </div>

        <div style={{ background: '#1C1C1E', borderRadius: '16px', padding: '14px 10px', border: '1px solid rgba(84,84,88,0.35)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
          <p style={{ fontSize: '10px', color: 'rgba(235,235,245,0.4)', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.5px', whiteSpace: 'nowrap' }}>Target</p>
          <BodyMap activeMuscles={workout.muscles} accentColor={workout.color} size={72} />
        </div>
      </div>

      <Button
        variant="primary"
        onClick={handleStart}
        disabled={cameraState === 'loading' || (cameraState === 'ready' && !canBegin)}
        color={workout.color}
        style={{ width: '100%' }}
      >
        {cameraState === 'denied'
          ? 'Start Without Camera'
          : cameraState === 'loading'
          ? 'Waiting for camera…'
          : canBegin
          ? 'Begin Session'
          : 'Checking environment…'}
      </Button>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes glowPulse { 0%,100% { opacity: 1; } 50% { opacity: 0.4; } }
      `}</style>
    </div>
  );
}
