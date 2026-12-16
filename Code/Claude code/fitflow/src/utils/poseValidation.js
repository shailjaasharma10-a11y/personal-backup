// Example: Validate yoga downward dog pose
export const validateDownwardDog = (keypoints) => {
  if (!keypoints || keypoints.length < 16) return { valid: false, score: 0, feedback: [] };

  const leftShoulder = keypoints[5];
  const rightShoulder = keypoints[6];
  const leftElbow = keypoints[7];
  const leftHip = keypoints[11];
  const rightHip = keypoints[12];

  let score = 100;
  const feedback = [];

  // Check shoulder alignment
  if (leftShoulder && rightShoulder) {
    const shoulderDiff = Math.abs(leftShoulder.y - rightShoulder.y);
    if (shoulderDiff > 0.1) {
      score -= 15;
      feedback.push('Keep shoulders level');
    }
  }

  // Check hip alignment
  if (leftHip && rightHip) {
    const hipDiff = Math.abs(leftHip.y - rightHip.y);
    if (hipDiff > 0.1) {
      score -= 15;
      feedback.push('Align hips');
    }
  }

  // Check arms straight
  if (leftShoulder && leftElbow) {
    const leftArmAngle = calculateAngle(
      leftShoulder,
      leftElbow,
      { x: leftShoulder.x, y: leftShoulder.y - 1 }
    );
    if (leftArmAngle > 20) {
      score -= 10;
      feedback.push('Straighten arms');
    }
  }

  return {
    valid: score > 60,
    score: Math.max(0, score),
    feedback,
  };
};

// Calculate angle between three points
function calculateAngle(a, b, c) {
  const radians =
    Math.atan2(c.y - b.y, c.x - b.x) - Math.atan2(a.y - b.y, a.x - b.x);
  return Math.abs((radians * 180) / Math.PI);
}

// Generic rep counter (based on vertical movement) — kept for back-compat
export const detectRep = (currentPose, previousPose) => {
  if (!currentPose || !previousPose) return false;
  if (!currentPose[11] || !currentPose[12] || !previousPose[11] || !previousPose[12]) return false;

  const currentHips = (currentPose[11].y + currentPose[12].y) / 2;
  const previousHips = (previousPose[11].y + previousPose[12].y) / 2;

  return Math.abs(currentHips - previousHips) > 0.1;
};

// ──────────────────────────────────────────────────────────────
// Exercise-specific stateful rep trackers
// ──────────────────────────────────────────────────────────────

// MoveNet keypoint indices
// 0 nose · 5/6 L/R shoulder · 7/8 elbow · 9/10 wrist
// 11/12 L/R hip · 13/14 knee · 15/16 ankle

const REP_COOLDOWN_MS = 350;

export function createExerciseTracker(exerciseName) {
  const name = (exerciseName || '').toLowerCase();
  const state = {
    lastRepTime: 0,
    lastQuadrant: null,
    quadrantsHit: new Set(),
    phase: 'idle',
    history: [],
    side: null,
  };

  const detector = pickDetector(name);

  return {
    name,
    update(kp) {
      const now = Date.now();
      if (now - state.lastRepTime < REP_COOLDOWN_MS) {
        return { rep: false, ...snapshot(state) };
      }
      try {
        const result = detector(kp, state, now);
        return { ...result, ...snapshot(state) };
      } catch {
        return { rep: false, ...snapshot(state) };
      }
    },
    reset() {
      state.lastRepTime = 0;
      state.lastQuadrant = null;
      state.quadrantsHit.clear();
      state.phase = 'idle';
      state.history = [];
      state.side = null;
    },
  };
}

function snapshot(state) {
  return {
    side: state.side,
    phase: state.phase,
    quadrantsHit: state.quadrantsHit ? state.quadrantsHit.size : 0,
  };
}

export function getExerciseInstruction(exerciseName) {
  const name = (exerciseName || '').toLowerCase();
  if (name.includes('neck')) return 'Turn your head left, then right — slowly';
  if (name.includes('hip circle')) return 'Rotate hips in a full circle — slow & wide';
  if (name.includes('jumping jack')) return 'Jump feet wide + arms overhead, then back';
  if (name.includes('arm circle')) return 'Extend arms — draw large circles forward';
  if (name.includes('shoulder roll')) return 'Lift shoulders → back → down → forward';
  if (name.includes('lateral lunge')) return 'Step wide to one side, bend the knee, return';
  if (name.includes('thoracic')) return 'Arms crossed — rotate upper back left & right';
  if (name.includes('twist')) return 'Feet planted — rotate torso side to side';
  if (name.includes('cat-cow') || name.includes('cat cow')) return 'Arch your back, then round it slowly';
  if (name.includes('ankle circle')) return 'Lift one foot — draw full circles at the ankle';
  if (name.includes('high knee')) return 'Drive knees alternately above hip height';
  if (name.includes('butt kick')) return 'Kick heels up toward your glutes';
  if (name.includes('march')) return 'Lift knees to hip height — alternate sides';
  // Holds
  if (name.includes('mountain')) return 'Stand tall, feet hip-width, arms relaxed';
  if (name.includes('forward fold')) return 'Hinge at hips, let torso hang heavy';
  if (name.includes('warrior')) return 'Front knee 90°, arms overhead, square hips';
  if (name.includes('downward')) return 'Inverted V — hips high, palms flat';
  if (name.includes('child')) return 'Hips toward heels, arms extended, breathe';
  if (name.includes('balance')) return 'Lift one knee to hip height — hold steady';
  return 'Follow the cue and move steadily';
}

function pickDetector(name) {
  if (name.includes('neck')) return detectNeckRotation;
  if (name.includes('hip circle')) return detectHipCircle;
  if (name.includes('jumping jack')) return detectJumpingJack;
  if (name.includes('arm circle')) return detectArmCircle;
  if (name.includes('shoulder roll')) return detectShoulderRoll;
  if (name.includes('lateral lunge')) return detectLateralLunge;
  if (name.includes('thoracic') || name.includes('twist')) return detectTorsoTwist;
  if (name.includes('cat-cow') || name.includes('cat cow')) return detectCatCow;
  if (name.includes('ankle circle')) return detectAnkleCircle;
  return detectGenericVertical;
}

// Push value into bounded history
function pushHist(state, v, max = 36) {
  state.history.push(v);
  if (state.history.length > max) state.history.shift();
}

// Quadrant of an angle in radians (-PI..PI). 4 quadrants.
function quadrantOf(angle) {
  if (angle >= -Math.PI / 4 && angle < Math.PI / 4) return 0;       // right
  if (angle >= Math.PI / 4 && angle < 3 * Math.PI / 4) return 1;    // down
  if (angle >= -3 * Math.PI / 4 && angle < -Math.PI / 4) return 3;  // up
  return 2;                                                          // left
}

function rotationRep(state, angle, now) {
  const q = quadrantOf(angle);
  if (q !== state.lastQuadrant) {
    state.quadrantsHit.add(q);
    state.lastQuadrant = q;
  }
  if (state.quadrantsHit.size >= 4) {
    state.quadrantsHit.clear();
    state.lastRepTime = now;
    return { rep: true };
  }
  return { rep: false };
}

// Neck Rotation: nose moves left ↔ right relative to shoulder-center
// One rep = a left↔right swing (i.e., crossed center from one side to the other)
function detectNeckRotation(kp, state, now) {
  const nose = kp[0], ls = kp[5], rs = kp[6];
  if (!nose || !ls || !rs) return { rep: false };
  if (nose.score < 0.4 || ls.score < 0.35 || rs.score < 0.35) return { rep: false };

  const shoulderCx = (ls.x + rs.x) / 2;
  const shoulderWidth = Math.abs(rs.x - ls.x);
  if (shoulderWidth < 30) return { rep: false }; // too small / not facing camera

  // Offset of nose from shoulder-center, normalized by shoulder width
  const offset = (nose.x - shoulderCx) / shoulderWidth;
  const turnedThreshold = 0.18; // ~18% of shoulder width

  let side = null;
  if (offset > turnedThreshold) side = 'right';
  else if (offset < -turnedThreshold) side = 'left';

  if (!side) return { rep: false };

  if (state.side && state.side !== side) {
    // Crossed from one side to the other — count one rep
    state.side = side;
    state.lastRepTime = now;
    return { rep: true };
  }
  if (!state.side) state.side = side;
  return { rep: false };
}

// Hip Circles: hip-center orbits around shoulder-center
function detectHipCircle(kp, state, now) {
  const lh = kp[11], rh = kp[12], ls = kp[5], rs = kp[6];
  if (!lh || !rh || !ls || !rs) return { rep: false };
  if (Math.min(lh.score, rh.score, ls.score, rs.score) < 0.35) return { rep: false };
  const hipCx = (lh.x + rh.x) / 2, hipCy = (lh.y + rh.y) / 2;
  const shCx = (ls.x + rs.x) / 2, shCy = (ls.y + rs.y) / 2;
  const angle = Math.atan2(hipCy - shCy, hipCx - shCx);
  return rotationRep(state, angle, now);
}

// Arm Circles: wrist orbits around shoulder
function detectArmCircle(kp, state, now) {
  const ls = kp[5], lw = kp[9], rs = kp[6], rw = kp[10];
  // pick whichever wrist is more visible
  let s, w;
  if ((lw?.score || 0) >= (rw?.score || 0)) { s = ls; w = lw; } else { s = rs; w = rw; }
  if (!s || !w || s.score < 0.4 || w.score < 0.3) return { rep: false };
  const angle = Math.atan2(w.y - s.y, w.x - s.x);
  return rotationRep(state, angle, now);
}

// Jumping Jacks: arms up + feet apart → arms down + feet together
function detectJumpingJack(kp, state, now) {
  const lw = kp[9], rw = kp[10], ls = kp[5], rs = kp[6];
  if (!lw || !rw || !ls || !rs) return { rep: false };
  if (Math.min(lw.score, rw.score) < 0.3) return { rep: false };
  const armsUp = lw.y < ls.y && rw.y < rs.y;
  if (armsUp && state.phase !== 'up') { state.phase = 'up'; return { rep: false }; }
  if (!armsUp && state.phase === 'up') {
    state.phase = 'down';
    state.lastRepTime = now;
    return { rep: true };
  }
  return { rep: false };
}

// Shoulder Rolls: shoulder Y oscillates
function detectShoulderRoll(kp, state, now) {
  const ls = kp[5], rs = kp[6];
  if (!ls || !rs || ls.score < 0.4 || rs.score < 0.4) return { rep: false };
  const avgY = (ls.y + rs.y) / 2;
  pushHist(state, avgY);
  if (state.history.length < 12) return { rep: false };
  const min = Math.min(...state.history), max = Math.max(...state.history);
  if (max - min < 12) return { rep: false };
  const lowZone = max - (max - min) * 0.25;
  const highZone = min + (max - min) * 0.25;
  if (avgY <= highZone && state.phase !== 'lifted') {
    state.phase = 'lifted';
    return { rep: false };
  }
  if (avgY >= lowZone && state.phase === 'lifted') {
    state.phase = 'dropped';
    state.lastRepTime = now;
    return { rep: true };
  }
  return { rep: false };
}

// Lateral Lunge: hip-center X moves out then back to center
function detectLateralLunge(kp, state, now) {
  const lh = kp[11], rh = kp[12];
  if (!lh || !rh || lh.score < 0.4 || rh.score < 0.4) return { rep: false };
  const cx = (lh.x + rh.x) / 2;
  pushHist(state, cx);
  if (state.history.length < 12) return { rep: false };
  const min = Math.min(...state.history), max = Math.max(...state.history);
  const range = max - min;
  if (range < 35) return { rep: false };
  const mid = (min + max) / 2;
  const offset = Math.abs(cx - mid);
  if (offset > range * 0.35 && state.phase !== 'out') {
    state.phase = 'out';
    return { rep: false };
  }
  if (offset < range * 0.15 && state.phase === 'out') {
    state.phase = 'center';
    state.lastRepTime = now;
    return { rep: true };
  }
  return { rep: false };
}

// Torso Twist / Thoracic Rotation: shoulder line foreshortens when twisted
function detectTorsoTwist(kp, state, now) {
  const ls = kp[5], rs = kp[6];
  if (!ls || !rs || ls.score < 0.4 || rs.score < 0.4) return { rep: false };
  const width = Math.abs(rs.x - ls.x);
  pushHist(state, width);
  if (state.history.length < 12) return { rep: false };
  const min = Math.min(...state.history), max = Math.max(...state.history);
  if (max - min < 20) return { rep: false };
  const narrow = min + (max - min) * 0.3;
  const wide = max - (max - min) * 0.3;
  if (width <= narrow && state.phase !== 'twisted') {
    state.phase = 'twisted';
    return { rep: false };
  }
  if (width >= wide && state.phase === 'twisted') {
    state.phase = 'open';
    state.lastRepTime = now;
    return { rep: true };
  }
  return { rep: false };
}

// Cat-Cow: torso length (shoulder→hip) cycles between shorter & longer
function detectCatCow(kp, state, now) {
  const ls = kp[5], rs = kp[6], lh = kp[11], rh = kp[12];
  if (!ls || !rs || !lh || !rh) return { rep: false };
  if (Math.min(ls.score, rs.score, lh.score, rh.score) < 0.35) return { rep: false };
  const sCx = (ls.x + rs.x) / 2, sCy = (ls.y + rs.y) / 2;
  const hCx = (lh.x + rh.x) / 2, hCy = (lh.y + rh.y) / 2;
  const torsoLen = Math.hypot(sCx - hCx, sCy - hCy);
  pushHist(state, torsoLen);
  if (state.history.length < 12) return { rep: false };
  const min = Math.min(...state.history), max = Math.max(...state.history);
  if (max - min < 10) return { rep: false };
  if (torsoLen >= max - (max - min) * 0.2 && state.phase !== 'arched') {
    state.phase = 'arched';
    return { rep: false };
  }
  if (torsoLen <= min + (max - min) * 0.2 && state.phase === 'arched') {
    state.phase = 'rounded';
    state.lastRepTime = now;
    return { rep: true };
  }
  return { rep: false };
}

// Ankle Circles: hard to detect — time-based pacing (~1.8s/circle)
function detectAnkleCircle(_kp, state, now) {
  if (!state.lastRepTime) { state.lastRepTime = now; return { rep: false }; }
  if (now - state.lastRepTime >= 1800) {
    state.lastRepTime = now;
    return { rep: true };
  }
  return { rep: false };
}

// Generic vertical motion (fallback)
function detectGenericVertical(kp, state, now) {
  const lh = kp[11], rh = kp[12];
  if (!lh || !rh || lh.score < 0.4 || rh.score < 0.4) return { rep: false };
  const y = (lh.y + rh.y) / 2;
  pushHist(state, y);
  if (state.history.length < 12) return { rep: false };
  const min = Math.min(...state.history), max = Math.max(...state.history);
  if (max - min < 20) return { rep: false };
  if (y <= min + (max - min) * 0.25 && state.phase !== 'high') {
    state.phase = 'high';
    return { rep: false };
  }
  if (y >= max - (max - min) * 0.25 && state.phase === 'high') {
    state.phase = 'low';
    state.lastRepTime = now;
    return { rep: true };
  }
  return { rep: false };
}
