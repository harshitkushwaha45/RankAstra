import React, { createContext, useCallback, useContext, useState } from 'react';
import { PlanSlug } from '@/types';

interface EnquiryContextValue {
  isOpen: boolean;
  selectedPlan: PlanSlug;
  sourcePage: string;
  openEnquiryModal: (plan?: PlanSlug, sourcePage?: string) => void;
  closeEnquiryModal: () => void;
  setSelectedPlan: (plan: PlanSlug) => void;
}

const EnquiryContext = createContext<EnquiryContextValue | null>(null);

export const EnquiryProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<PlanSlug>('edge');
  const [sourcePage, setSourcePage] = useState('website');

  const openEnquiryModal = useCallback((plan: PlanSlug = 'edge', source = 'website') => {
    setSelectedPlan(plan);
    setSourcePage(source);
    setIsOpen(true);
  }, []);

  const closeEnquiryModal = useCallback(() => {
    setIsOpen(false);
  }, []);

  return (
    <EnquiryContext.Provider
      value={{
        isOpen,
        selectedPlan,
        sourcePage,
        openEnquiryModal,
        closeEnquiryModal,
        setSelectedPlan,
      }}
    >
      {children}
    </EnquiryContext.Provider>
  );
};

export const useEnquiryModal = (): EnquiryContextValue => {
  const ctx = useContext(EnquiryContext);
  if (!ctx) {
    throw new Error('useEnquiryModal must be used inside EnquiryProvider');
  }
  return ctx;
};
