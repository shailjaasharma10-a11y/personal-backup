import React from 'react';

export interface NavItem {
  id: string;
  label: string;
  icon: React.ReactNode;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
}

export interface ClaimStep {
  id: number;
  title: string;
  subtitle?: string;
  isActive: boolean;
  isCompleted: boolean;
}