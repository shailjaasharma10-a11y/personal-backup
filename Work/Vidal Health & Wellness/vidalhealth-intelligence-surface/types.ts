
export type AppType = 'hospital' | 'claims' | 'policy' | null;
export type ConsultationType = 'clinic' | 'online';
export type Severity = 'mild' | 'moderate' | 'severe' | null;
export type MemberType = 'Self' | 'Wife' | 'Daughter' | 'Son' | 'Father' | 'Mother';

export interface AppConfig {
  id: 'hospital' | 'claims' | 'policy';
  name: string;
  description: string;
  icon: string;
  placeholder: string;
  color: string;
  lightColor: string;
}

export interface Doctor {
  id: string;
  name: string;
  specialty: string;
  degree?: string;
  rating: string;
  distance: string;
  matchScore: number;
  avatar: string;
  images: string[];
  bio: string;
  tags: string[];
  experience: number;
  fee: number;
  coveredCost: number;
  badge: 'Best Match' | 'Fastest Available' | 'Fully Covered' | 'Senior Expert';
  earliestSlot: string;
}

export interface AppointmentIntent {
  id: string;
  specialty: string | null;
  doctor: string | null;
  date: string | null;
  time: string | null;
  timestamp: number;
  isConfirmed: boolean;
  isConflict?: boolean;
  requestedTime?: string | null;
  member: MemberType;
  policy: string;
  detectedSymptom?: string | null;
  severity?: Severity;
  currentStep?: 'triage' | 'selection' | 'details' | 'confirmation';
  intentType?: string;
  needsClarification?: boolean;
  requiresSeverityInteraction?: boolean;
}

export interface ConversationThread {
  id: string;
  type: 'appointment' | 'claim' | 'policy';
  title: string;
  lastMessage: string;
  timestamp: number;
  isResumable: boolean;
  intent?: AppointmentIntent;
}

export interface ConversationHistoryProps {
  onResume: (thread: ConversationThread) => void;
  onClear: () => void;
}

