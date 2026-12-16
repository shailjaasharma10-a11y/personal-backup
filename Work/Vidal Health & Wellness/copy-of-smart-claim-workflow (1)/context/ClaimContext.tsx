import React, { createContext, useContext, useState } from 'react';

interface ClaimContextType {
  currentStep: number;
  setCurrentStep: (step: number) => void;
}

const ClaimContext = createContext<ClaimContextType | undefined>(undefined);

export const ClaimProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentStep, setCurrentStep] = useState(1);

  return (
    <ClaimContext.Provider value={{ currentStep, setCurrentStep }}>
      {children}
    </ClaimContext.Provider>
  );
};

export const useClaim = () => {
  const context = useContext(ClaimContext);
  if (context === undefined) {
    throw new Error('useClaim must be used within a ClaimProvider');
  }
  return context;
};