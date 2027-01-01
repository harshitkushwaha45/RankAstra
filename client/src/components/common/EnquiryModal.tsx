import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { useEnquiryModal } from '@/hooks/useEnquiryModal';
import { EnquiryForm } from './EnquiryForm';

export const EnquiryModal: React.FC = () => {
  const { isOpen, selectedPlan, sourcePage, closeEnquiryModal } = useEnquiryModal();

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeEnquiryModal();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, closeEnquiryModal]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#041328]/70 p-3 sm:p-6 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="enquiry-modal-title"
      onClick={closeEnquiryModal}
    >
      <div
        className="relative max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-[20px] border border-[#C9972B]/30 bg-[#FFFCF5] p-5 sm:p-8 shadow-elevated"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-5 flex items-start justify-between gap-4 border-b border-[#071D3B]/10 pb-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#8F620B]">
              RankAstra Mentorship Enquiry
            </p>
            <h2
              id="enquiry-modal-title"
              className="mt-1 font-serif text-2xl font-bold text-[#071D3B]"
            >
              Begin Your Personalised Roadmap
            </h2>
          </div>

          <button
            type="button"
            onClick={closeEnquiryModal}
            aria-label="Close mentorship enquiry form"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#071D3B]/15 bg-white text-[#071D3B] transition hover:bg-[#F4F7FB]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <EnquiryForm initialPlan={selectedPlan} sourcePage={sourcePage} compact />
      </div>
    </div>
  );
};
