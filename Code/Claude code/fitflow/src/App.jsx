import { useWorkoutStore } from './store/workoutStore';
import Header from './components/ui/Header';
import Onboarding from './components/screens/Onboarding';
import WorkoutSelect from './components/screens/WorkoutSelect';
import CameraSetup from './components/screens/CameraSetup';
import LiveWorkout from './components/screens/LiveWorkout';
import Results from './components/screens/Results';
import './styles/globals.css';

export default function App() {
  const currentScreen = useWorkoutStore((state) => state.currentScreen);

  const screens = {
    onboarding: <Onboarding />,
    workoutSelect: <WorkoutSelect />,
    setup: <CameraSetup />,
    workout: <LiveWorkout />,
    results: <Results />,
  };

  return (
    <div className="app-shell">
      <div className="app-container">
        <Header />
        {screens[currentScreen]}
      </div>
    </div>
  );
}
