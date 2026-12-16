import { create } from 'zustand';

export const useWorkoutStore = create((set) => ({
  // State
  currentScreen: 'onboarding', // onboarding, workoutSelect, setup, workout, results
  fitnessLevel: null, // beginner, intermediate, advanced, elite
  workoutType: null, // yoga, cardio, mobility
  reps: 0,
  formScore: 87,
  isRunning: false,
  duration: 0,
  feedback: '',

  // Actions
  setScreen: (screen) => set({ currentScreen: screen }),
  setFitnessLevel: (level) => set({ fitnessLevel: level }),
  setWorkoutType: (type) => set({ workoutType: type }),
  incrementReps: () => set((state) => ({ reps: state.reps + 1 })),
  setFormScore: (score) => set({ formScore: score }),
  setIsRunning: (running) => set({ isRunning: running }),
  setDuration: (duration) => set({ duration }),
  setFeedback: (msg) => set({ feedback: msg }),

  reset: () => set({
    reps: 0,
    formScore: 87,
    isRunning: false,
    duration: 0,
    feedback: '',
  }),
}));
