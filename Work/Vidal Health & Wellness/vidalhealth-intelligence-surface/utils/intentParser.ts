import { AppointmentIntent, MemberType } from '../types';

export type IntentType =
    | 'booking'
    | 'symptom'  // NEW: Symptom-based query
    | 'emergency'
    | 'guidance'
    | 'coverage'
    | 'reschedule'
    | 'cancel'
    | 'lab_test'
    | 'second_opinion'
    | 'ambiguous'
    | 'no_results';

export interface ParsedIntent extends AppointmentIntent {
    intentType: IntentType;
    confidence: number;
    originalQuery: string;
    suggestedAction?: string;
    // Symptom-specific metadata
    detectedSymptom?: string;
    needsClarification?: boolean;
    clarificationNeeded?: ('urgency' | 'duration' | 'severity')[];
    requiresSeverityInteraction?: boolean;
}

const SPECIALTY_KEYWORDS: Record<string, string> = {
    'heart': 'Cardiology',
    'cardio': 'Cardiology',
    'chest': 'Cardiology',
    'skin': 'Dermatology',
    'derma': 'Dermatology',
    'rash': 'Dermatology',
    'tooth': 'Dental',
    'teeth': 'Dental',
    'dentist': 'Dental',
    'bone': 'Orthopaedic',
    'joint': 'Orthopaedic',
    'knee': 'Orthopaedic',
    'back': 'Orthopaedic',
    'ortho': 'Orthopaedic',
    'child': 'Pediatrics',
    'kid': 'Pediatrics',
    'baby': 'Pediatrics',
    'eye': 'Ophthalmology',
    'vision': 'Ophthalmology',
    'cataract': 'Ophthalmology',
    'nerve': 'Neurology',
    'brain': 'Neurology',
    'headache': 'Neurology',
    'migraine': 'Neurology',
    'stomach': 'Gastroenterology',
    'gastric': 'Gastroenterology',
    'woman': 'Gynecology',
    'women': 'Gynecology',
    'cancer': 'Oncology',
    'tumor': 'Oncology',
    'general': 'General Practice',
    'physician': 'General Practice',
    'fever': 'General Practice',
    'cold': 'General Practice',
    'flu': 'General Practice',
};

const EMERGENCY_KEYWORDS = ['chest pain', 'emergency', 'heart attack', 'stroke', 'breathe', 'unconscious', 'bleeding', 'accident', 'now', 'urgent'];
const COVERAGE_KEYWORDS = ['claim', 'cover', 'insurance', 'pay', 'cost', 'cashless', 'price', 'cheap', 'expensive'];
const GUIDANCE_KEYWORDS = ['what to do', 'help', 'guide', 'advice', 'symptom'];

// Symptom keywords that indicate a symptom-based query
const SYMPTOM_KEYWORDS = [
    'pain', 'ache', 'hurt', 'sore', 'fever', 'cough', 'cold', 'flu',
    'nausea', 'vomit', 'dizzy', 'tired', 'weak', 'rash', 'itch',
    'swelling', 'bleeding', 'burn', 'cut', 'bruise', 'sprain'
];

export const parseIntent = (query: string, currentMember: MemberType): ParsedIntent => {
    const lowerQuery = query.toLowerCase();

    // 1. Emergency Detection (Scenario 21)
    if (EMERGENCY_KEYWORDS.some(k => lowerQuery.includes(k))) {
        return {
            id: 'emergency-' + Date.now(),
            intentType: 'emergency',
            specialty: 'Emergency Medicine',
            doctor: null,
            date: 'Today',
            time: 'NOW',
            requestedTime: 'NOW',
            isConflict: false,
            timestamp: Date.now(),
            isConfirmed: false,
            member: currentMember,
            policy: 'Vidal Platinum',
            currentStep: 'selection',
            confidence: 0.99,
            originalQuery: query,
            suggestedAction: 'Call Ambulance'
        };
    }

    // 2. Cancellation/Reschedule (Scenario 19, 20)
    if (lowerQuery.includes('cancel')) {
        return createBaseIntent('cancel', query, currentMember);
    }
    if (lowerQuery.includes('reschedule') || lowerQuery.includes('change')) {
        return createBaseIntent('reschedule', query, currentMember);
    }

    // 3. Lab/Test (Scenario 24)
    if (lowerQuery.includes('test') || lowerQuery.includes('lab') || lowerQuery.includes('blood') || lowerQuery.includes('scan') || lowerQuery.includes('x-ray')) {
        const intent = createBaseIntent('lab_test', query, currentMember);
        intent.specialty = 'Diagnostics';
        return intent;
    }

    // 4. Symptom Detection (NEW: Scenario 1 - Symptom-based search)
    const hasSymptom = SYMPTOM_KEYWORDS.some(k => lowerQuery.includes(k));

    // 5. Specialty Extraction (Scenarios 1, 3, 13)
    let specialty: string | null = null;
    let detectedSymptom: string | null = null;

    for (const [key, value] of Object.entries(SPECIALTY_KEYWORDS)) {
        if (lowerQuery.includes(key)) {
            specialty = value;
            // If it's a symptom keyword, capture it
            if (SYMPTOM_KEYWORDS.some(s => key.includes(s) || lowerQuery.includes(s))) {
                detectedSymptom = key;
            }
            break;
        }
    }

    // If symptom detected but no specialty yet, try to infer
    if (hasSymptom && !specialty) {
        // Check for body part + pain/ache patterns
        if (lowerQuery.includes('back') || lowerQuery.includes('knee') || lowerQuery.includes('joint')) {
            specialty = 'Orthopaedic';
            detectedSymptom = lowerQuery.match(/(back|knee|joint|bone)\s*(pain|ache)/)?.[0] || 'pain';
        } else if (lowerQuery.includes('tooth') || lowerQuery.includes('teeth')) {
            specialty = 'Dental';
            detectedSymptom = 'tooth pain';
        } else if (lowerQuery.includes('head')) {
            specialty = 'Neurology';
            detectedSymptom = 'headache';
        } else if (lowerQuery.includes('stomach') || lowerQuery.includes('abdomen')) {
            specialty = 'Gastroenterology';
            detectedSymptom = 'stomach pain';
        } else {
            // Default to General Practice for unspecified symptoms
            specialty = 'General Practice';
            detectedSymptom = SYMPTOM_KEYWORDS.find(s => lowerQuery.includes(s)) || 'symptom';
        }
    }

    // 6. Doctor Name Extraction (Scenario 5, 6, 16)
    const doctorMatch = lowerQuery.match(/dr\.?\s?([a-z]+)/i);
    let doctorName = doctorMatch ? `Dr. ${doctorMatch[1].charAt(0).toUpperCase() + doctorMatch[1].slice(1)}` : null;

    // 7. Time Extraction (Scenario 4, 6)
    const timeMatch = lowerQuery.match(/(\d+)\s*(pm|am)/i);
    const time = timeMatch ? timeMatch[0].toUpperCase() : null;

    let date = 'Today';
    if (lowerQuery.includes('tomorrow')) date = 'Tomorrow';
    if (lowerQuery.includes('weekend')) date = 'This Weekend';

    // 8. Symptom-Based Intent (if symptom detected)
    if (hasSymptom && specialty) {
        // Check if user explicitly searched for doctor or specialty
        // If they did, skip clarification and go straight to booking
        const hasExplicitIntent = doctorName !== null ||
            lowerQuery.includes('doctor') ||
            lowerQuery.includes('specialist') ||
            lowerQuery.includes('ortho') ||
            lowerQuery.includes('dentist') ||
            lowerQuery.includes('cardio');

        return {
            id: Math.random().toString(36).substr(2, 9),
            intentType: hasExplicitIntent ? 'booking' : 'symptom',
            specialty: specialty,
            doctor: doctorName, // Will be auto-matched to best specialist if null
            date: date,
            time: null,
            requestedTime: time,
            isConflict: false,
            timestamp: Date.now(),
            isConfirmed: false,
            member: currentMember,
            policy: 'Vidal Platinum',
            currentStep: 'selection',
            confidence: 0.9,
            originalQuery: query,
            detectedSymptom: detectedSymptom || undefined,
            needsClarification: !hasExplicitIntent, // Only need clarification for pure symptom queries
            clarificationNeeded: !hasExplicitIntent ? ['urgency', 'duration'] : undefined,
            requiresSeverityInteraction: !hasExplicitIntent && (lowerQuery.includes('fever') || lowerQuery.includes('back pain'))
        };
    }

    // 9. Ambiguity Check (Scenario 7, 26)
    // Don't mark as ambiguous if user mentioned doctor/specialist
    const hasDoctorIntent = lowerQuery.includes('doctor') ||
        lowerQuery.includes('dr') ||
        lowerQuery.includes('specialist') ||
        doctorName !== null;

    if (!specialty && !doctorName && !hasDoctorIntent) {
        const intent = createBaseIntent('ambiguous', query, currentMember);
        // If it's coverage related (Scenario 12)
        if (COVERAGE_KEYWORDS.some(k => lowerQuery.includes(k))) {
            intent.intentType = 'coverage';
        } else if (GUIDANCE_KEYWORDS.some(k => lowerQuery.includes(k))) {
            intent.intentType = 'guidance'; // Scenario 14
        }
        return intent;
    }

    // 10. Base Booking Intent (including doctor queries without specialty)
    return {
        id: Math.random().toString(36).substr(2, 9),
        intentType: 'booking',
        specialty: specialty || 'General Practice', // Default to General Practice if no specialty
        doctor: doctorName,
        date: date,
        time: null,
        requestedTime: time,
        isConflict: lowerQuery.includes('7pm') || lowerQuery.includes('19:00'), // Mock conflict logic
        timestamp: Date.now(),
        isConfirmed: false,
        member: currentMember,
        policy: 'Vidal Platinum',
        currentStep: 'selection',
        confidence: 0.85,
        originalQuery: query
    };
};

const createBaseIntent = (type: IntentType, query: string, member: MemberType): ParsedIntent => {
    return {
        id: Math.random().toString(36).substr(2, 9),
        intentType: type,
        specialty: null,
        doctor: null,
        date: 'Today',
        time: null,
        requestedTime: null,
        isConflict: false,
        timestamp: Date.now(),
        isConfirmed: false,
        member: member,
        policy: 'Vidal Platinum',
        currentStep: 'selection',
        confidence: 0.8,
        originalQuery: query
    };
};
