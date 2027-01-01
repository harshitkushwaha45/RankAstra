import React from 'react';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { PricingSection } from '@/components/sections/PricingSection';
import { FaqAccordionSection } from '@/components/sections/FaqAccordionSection';
import { PageHeader } from '@/components/ui/PageHeader';

export const PricingPage: React.FC = () => {
  useDocumentTitle({
    title: 'Mentorship Pricing & Plan Comparison',
    description:
      'Transparent pricing for RankAstra UPSC & State PCS mentorship: Foundation (₹999/Month), Edge (₹2,499/Month) and Pinnacle (₹14,999/6 Months).',
    canonicalPath: '/pricing',
  });

  return (
    <>
      <PageHeader
        eyebrow="Pricing"
        breadcrumbLabel="Pricing"
        title="Mentorship Plans & Comparison"
        description="Monthly flexibility (Foundation and Edge) and an integrated six-month track (Pinnacle)."
      />

      <PricingSection sourcePage="pricing-page" showComparison={false} hideHeading />
      <FaqAccordionSection limit={4} showViewAllLink />
    </>
  );
};
