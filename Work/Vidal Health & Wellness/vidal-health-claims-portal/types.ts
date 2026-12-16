import React from 'react';

export type FamilyMember = 'You' | 'Father' | 'Mother';

export interface DecisionFork {
  id: string;
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  color: 'teal' | 'blue' | 'purple' | 'orange';
}

export interface AutocompleteSuggestion {
  id: string;
  icon: React.ReactNode;
  mainText: string;
  subText: string;
}

export interface PendingAction {
  title: string;
  missing: string;
  user: string;
}

export interface UserStatus {
  opdBalance: number;
  coverage: string;
  policyStatus: string;
  year: number;
}