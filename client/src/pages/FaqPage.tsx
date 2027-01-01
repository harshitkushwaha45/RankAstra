import React from 'react';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { FaqAccordionSection } from '@/components/sections/FaqAccordionSection';
import { FinalCtaSection } from '@/components/sections/FinalCtaSection';
import { PageHeader } from '@/components/ui/PageHeader';

export const FaqPage: React.FC = () => {
  useDocumentTitle({
    title: 'Frequently Asked Questions',
    description:
      'Answers to common questions about RankAstra UPSC & State PCS mentorship, Foundation, Edge and Pinnacle plans, bilingual support, Mains answer evaluation and cancellation policy.',
    canonicalPath: '/faq',
  });

  return (
    <>
      <PageHeader
        eyebrow="Help & Frequently Asked Questions"
        breadcrumbLabel="FAQs"
        title="Everything You Should Know About RankAstra Mentorship"
        description="Clear, factual answers regarding our one-to-one mentorship model, plan features, language support and cancellation terms."
      />

      <FaqAccordionSection />
      <FinalCtaSection />
    </>
  );
};
