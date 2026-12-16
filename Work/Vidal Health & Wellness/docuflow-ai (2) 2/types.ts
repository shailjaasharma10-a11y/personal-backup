
export type FlowStep = 
  | 'LANDING'
  | 'JOURNEY_SELECT'
  | 'UPLOAD' 
  | 'ANALYSIS' 
  | 'MAPPING' 
  | 'COVERAGE' 
  | 'REVIEW' 
  | 'SUBMITTED';

export type JourneyMode = 'ASSISTED' | 'SELF';

export enum DocumentStatus {
  PENDING = 'PENDING',
  PROCESSING = 'PROCESSING',
  COMPLETED = 'COMPLETED',
  ERROR = 'ERROR'
}

export type WarningSeverity = 'CRITICAL' | 'MEDIUM' | 'INFO';

export type AuditStage = 'FOUNDATION' | 'CASE_DISCOVERY' | 'FINANCIAL_SUPPORT';

export interface UIWarning {
  id: string;
  severity: WarningSeverity;
  label: string;
  description: string;
  actionable: boolean;
  type: 'DOCUMENT' | 'POLICY' | 'MAPPING';
  rationale: string; 
  consequence: string;
  isMandatory: boolean;
  stage: AuditStage;
  isLocked?: boolean;
  lockMessage?: string;
}

export interface AssistantMessage {
  id: string;
  role: 'assistant' | 'user' | 'system';
  text: string;
  timestamp: Date;
  contextItem?: string;
}

export interface AnalysisResult {
  title: string;
  summary: string;
  documentType: string;
  keyEntities: string[];
  actionItems: string[];
  sentiment?: 'Positive' | 'Neutral' | 'Negative';
  confidenceScore: number;
  extractedData?: Record<string, string | number>;
}

// Fixed: Added targetRequirement property to track which requirement a document fulfills
export interface DocumentItem {
  id: string;
  file: File;
  name: string;
  size: number;
  type: string;
  status: DocumentStatus;
  uploadDate: Date;
  analysis?: AnalysisResult;
  errorMessage?: string;
  pageCount?: number;
  warning?: string;
  isValid?: boolean; 
  verificationFlags?: string[];
  targetRequirement?: string;
}

export interface AdjudicationItem {
  id: string;
  category: string;
  description: string;
  claimedAmount: number;
  admissibleAmount: number;
  policyRule: string;
  status: 'COVERED' | 'PARTIAL' | 'EXCLUDED';
  reason?: string;
  logicExplanation?: string;
}

export interface PolicyCheck {
  id: string;
  label: string;
  status: 'PASSED' | 'MISSING' | 'WARNING';
  details: string;
}

export interface ClaimData {
  totalClaimed: number;
  policyLimit: number;
  approvedAmount: number;
  deductible: number;
  policyNumber: string;
  patientName: string;
  lineItems: AdjudicationItem[];
  policyChecks: PolicyCheck[];
  warnings: UIWarning[];
}
