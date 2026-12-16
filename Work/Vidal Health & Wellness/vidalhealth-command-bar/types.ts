
export type AppType = 'hospital' | 'claims' | 'policy' | null;

export type ExpansionState = 
  | 'loading' 
  | 'intent_selector'
  | 'ask_specialty'
  | 'ask_cashless'
  | 'ask_time'
  | 'ask_lab_type'
  | 'emergency' 
  | 'results' 
  | 'confirmed' 
  | null;

export interface ConversationFilters {
  specialty?: string;
  time?: string;
  distance?: string;
  cashless?: boolean;
  emergency?: boolean;
  labType?: string;
  claimId?: string;
  policyId?: string;
}

export interface ConversationState {
  intent: 'hospital' | 'doctor' | 'lab' | 'emergency' | 'claim_status' | 'policy_lookup' | null;
  filters: ConversationFilters;
}

export interface AppConfig {
  id: AppType;
  name: string;
  description: string;
  icon: string;
  placeholder: string;
  colors: {
    primary: string;
    tint: string;
    hover: string;
    accent: string;
  };
}

export interface AppointmentOption {
  id: string;
  doctorName: string;
  specialty: string;
  dateTime: string;
  location: string;
  rating: string;
  distance: string;
  isBestMatch?: boolean;
}

export interface HospitalOption {
  id: string;
  name: string;
  distance: string;
  rating: string;
  cashless: boolean;
  emergency: boolean;
  preauth?: boolean;
  beds?: string;
  waitTime?: string;
  specialties: string[];
  departments?: number;
}
