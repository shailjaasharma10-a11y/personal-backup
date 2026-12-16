
export type ViewState = 'hero' | 'portal';

export type WidgetType = 
  | 'clarification' 
  | 'preflight' 
  | 'upload' 
  | 'extraction' 
  | 'form' 
  | 'summary' 
  | 'success';

export interface Agent {
  id: string;
  name: string;
  icon: string;
  subtitle: string;
  color: string;
  description?: string;
}

export interface Message {
  id: string;
  text: string;
  sender: 'user' | 'ai';
  timestamp: Date;
  type?: 'text' | 'status';
}

export interface FileData {
  id: string;
  name: string;
  size: string;
  type: string;
  status: 'uploading' | 'scanning' | 'complete' | 'error';
  docType?: 'discharge' | 'bill' | 'receipt' | 'other';
  validationStatus?: 'valid' | 'warning' | 'error';
  validationMessage?: string;
}

export interface ExtractedData {
  patientName: string;
  policyNo: string;
  hospital: string;
  admissionDate: string;
  dischargeDate: string;
  diagnosis: string;
  amount: number;
  roomCharges: number;
  surgeryCharges: number;
  medicines: number;
}

export interface PolicyDetails {
  policyNumber: string;
  plan: string;
  coverageDetails: {
    opdLimit: number;
    ipdLimit: number;
    roomRentLimit: number;
    remainingAmount: number;
    networkHospitals: string[];
  }
}

declare global {
  interface Window {
    confetti: any;
  }
}
