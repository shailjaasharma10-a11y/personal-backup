import { Agent, ExtractedData, PolicyDetails } from './types';

export const USER_CONTEXT = {
  name: "Rohan Kumar",
  policyNo: "SD234567DFG",
  plan: "Bajaj Aarogya Care",
  avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Rohan"
};

export const USER_POLICY: PolicyDetails = {
  policyNumber: "SD234567DFG",
  plan: "Bajaj Aarogya Care",
  coverageDetails: {
    opdLimit: 25000,
    ipdLimit: 200000,
    roomRentLimit: 5000,
    remainingAmount: 213000,
    networkHospitals: ['Apollo', 'Ruby Hall Clinic', 'Fortis', 'Manipal']
  }
};

export const AGENTS: Agent[] = [
  { id: 'claim-filer', name: 'Claim Filer', icon: '🤖', subtitle: 'File OPD/IPD claims', color: 'from-blue-400 to-blue-600', description: 'Instant processing' },
  { id: 'hospital-finder', name: 'Hospital Finder', icon: '🏥', subtitle: 'Find network hospitals', color: 'from-green-400 to-green-600', description: 'Cashless available' },
  { id: 'policy-expert', name: 'Policy Expert', icon: '📋', subtitle: 'Understand coverage', color: 'from-purple-400 to-purple-600', description: '24/7 Support' },
  { id: 'pharmacy-asst', name: 'Pharmacy Asst', icon: '💊', subtitle: 'Order medicines', color: 'from-pink-400 to-pink-600', description: 'Home delivery' },
];

export const MOCK_EXTRACTED_DATA: ExtractedData = {
  patientName: "Rohan Kumar",
  policyNo: "SD234567DFG",
  hospital: "Ruby Hall Clinic",
  admissionDate: "2024-11-12",
  dischargeDate: "2024-11-15",
  diagnosis: "Knee Replacement Surgery (Left)",
  amount: 142500,
  roomCharges: 15000,
  surgeryCharges: 120000,
  medicines: 7500,
};

export const INITIAL_MESSAGES = [
  {
    id: '1',
    text: "Hello Rohan! I'm your Claim Filer assistant. I see you're looking to file a claim for knee surgery. I can help you with that.",
    sender: 'ai',
    timestamp: new Date()
  }
];