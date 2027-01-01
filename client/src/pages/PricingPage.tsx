import React from 'react';
import { CalendarCheck2, ShieldCheck } from 'lucide-react';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { PricingSection } from '@/components/sections/PricingSection';
import { FaqAccordionSection } from '@/components/sections/FaqAccordionSection';
import { FinalCtaSection } from '@/components/sections/FinalCtaSection';
import { PageHeader } from '@/components/ui/PageHeader';

export const PricingPage: React.FC = () => {
  useDocumentTitle({
    title: 'Mentorship Pricing & Plan Comparison',
    description:
      'Transparent pricing for RankAstra UPSC & State PCS mentorship: Foundation (₹999/Month), Edge (₹2,499/Month) and Pinnacle (₹14,999/6 Months). No lock-in.',
    canonicalPath: '/pricing',
  });

  return (
    <>
      <PageHeader
        eyebrow="Transparent Pricing"
        breadcrumbLabel="Pricing"
        title={
          <>
            Clear Plans Without Hidden{' '}
            <span className="whitespace-nowrap">Lock-Ins</span>
          </>
        }
        description="Choose between monthly flexibility (Foundation and Edge) or an integrated six-month mentorship sprint (Pinnacle). Selecting any plan opens a pre-filled mentorship enquiry."
        aside={
          <div className="flex flex-wrap gap-2.5 text-xs font-semibold">
            <span className="inline-flex items-center gap-2 rounded-xl border border-[#071D3B]/15 bg-white px-3.5 py-2 text-[#071D3B]">
              <CalendarCheck2 className="h-4 w-4 text-[#8F620B]" aria-hidden="true" />
              Monthly &amp; 6-Month Billing
            </span>
            <span className="inline-flex items-center gap-2 rounded-xl border border-[#071D3B]/15 bg-white px-3.5 py-2 text-[#071D3B]">
              <ShieldCheck className="h-4 w-4 text-[#8F620B]" aria-hidden="true" />
              Cancel Anytime, No Lock-in
            </span>
          </div>
        }
      />

      <PricingSection sourcePage="pricing-page" showComparison />
      <FaqAccordionSection limit={4} showViewAllLink />
      <FinalCtaSection />
    </>
  );
};
