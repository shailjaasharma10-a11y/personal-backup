import { useEffect, useRef, useState } from 'react';

/**
 * Voice-guided exercise pacer.
 * Emits prompts at a steady tempo so the user can follow along by ear
 * without looking at the screen.
 *
 * Steps cycle while `active` is true.
 */
export function useGuidedSteps({ exerciseName, active, speak }) {
  const [stepIdx, setStepIdx] = useState(0);
  const [currentStep, setCurrentStep] = useState(null);
  const idxRef = useRef(0);
  const timerRef = useRef(null);

  useEffect(() => {
    clearInterval(timerRef.current);
    setStepIdx(0);
    idxRef.current = 0;
    setCurrentStep(null);
    if (!active || !exerciseName) return;

    const plan = getStepsPlan(exerciseName);
    if (!plan || plan.steps.length === 0) return;

    const fire = () => {
      const step = plan.steps[idxRef.current % plan.steps.length];
      setCurrentStep(step);
      setStepIdx(idxRef.current);
      if (step.say && speak) speak(step.say, { force: true, interrupt: true });
      idxRef.current += 1;
    };

    // Speak first step immediately, then on cadence
    fire();
    timerRef.current = setInterval(fire, plan.intervalMs);
    return () => clearInterval(timerRef.current);
  }, [exerciseName, active, speak]);

  return { stepIdx, currentStep };
}

/**
 * Each exercise has a tempo and an alternating step sequence.
 * The pacing matches a comfortable rep cadence so the spoken cue
 * arrives just before the movement.
 */
function getStepsPlan(rawName) {
  const name = (rawName || '').toLowerCase();
  if (name.includes('neck')) return {
    intervalMs: 2200,
    steps: [
      { say: 'Turn left',  label: '← Turn left',  icon: '←' },
      { say: 'Center',     label: 'Center',        icon: '•' },
      { say: 'Turn right', label: 'Turn right →',  icon: '→' },
      { say: 'Center',     label: 'Center',        icon: '•' },
    ],
  };
  if (name.includes('twist') || name.includes('thoracic')) return {
    intervalMs: 1800,
    steps: [
      { say: 'Twist left',  label: '← Twist left',  icon: '↺' },
      { say: 'Twist right', label: 'Twist right →', icon: '↻' },
    ],
  };
  if (name.includes('lateral lunge')) return {
    intervalMs: 2400,
    steps: [
      { say: 'Lunge left',  label: '← Lunge left',  icon: '⇐' },
      { say: 'Center',      label: 'Reset center',   icon: '•' },
      { say: 'Lunge right', label: 'Lunge right ⇒', icon: '⇒' },
      { say: 'Center',      label: 'Reset center',   icon: '•' },
    ],
  };
  if (name.includes('hip circle')) return {
    intervalMs: 2200,
    steps: [
      { say: 'Around left',  label: '↺ Circle left',  icon: '↺' },
      { say: 'Around right', label: 'Circle right ↻', icon: '↻' },
    ],
  };
  if (name.includes('arm circle')) return {
    intervalMs: 2000,
    steps: [
      { say: 'Forward', label: 'Forward circles',  icon: '↻' },
      { say: 'Reverse', label: 'Reverse circles',  icon: '↺' },
    ],
  };
  if (name.includes('shoulder roll')) return {
    intervalMs: 1500,
    steps: [
      { say: 'Up',   label: 'Lift shoulders',  icon: '↑' },
      { say: 'Down', label: 'Drop shoulders',  icon: '↓' },
    ],
  };
  if (name.includes('jumping jack')) return {
    intervalMs: 800,
    steps: [
      { say: 'Out',  label: 'Arms out',  icon: '✦' },
      { say: 'In',   label: 'Arms in',   icon: '✦' },
    ],
  };
  if (name.includes('cat-cow') || name.includes('cat cow')) return {
    intervalMs: 2000,
    steps: [
      { say: 'Arch your back', label: '🐄 Cow — arch',  icon: '⌣' },
      { say: 'Round your spine', label: '🐱 Cat — round', icon: '⌢' },
    ],
  };
  if (name.includes('ankle circle')) return {
    intervalMs: 1800,
    steps: [
      { say: 'Around', label: 'Circle slowly', icon: '↻' },
    ],
  };
  if (name.includes('high knee')) return {
    intervalMs: 700,
    steps: [
      { say: 'Left knee',  label: '← Left knee up',  icon: '⤴' },
      { say: 'Right knee', label: 'Right knee up →', icon: '⤴' },
    ],
  };
  if (name.includes('butt kick')) return {
    intervalMs: 600,
    steps: [
      { say: 'Left',  label: '← Left heel',  icon: '⤵' },
      { say: 'Right', label: 'Right heel →', icon: '⤵' },
    ],
  };
  if (name.includes('march')) return {
    intervalMs: 900,
    steps: [
      { say: 'Left',  label: '← Left',  icon: '↑' },
      { say: 'Right', label: 'Right →', icon: '↑' },
    ],
  };
  if (name.includes('lunge') && !name.includes('lateral')) return {
    intervalMs: 2400,
    steps: [
      { say: 'Step left',  label: '← Step left',  icon: '⇐' },
      { say: 'Center',     label: 'Center',        icon: '•' },
      { say: 'Step right', label: 'Step right ⇒', icon: '⇒' },
      { say: 'Center',     label: 'Center',        icon: '•' },
    ],
  };
  return null;
}
