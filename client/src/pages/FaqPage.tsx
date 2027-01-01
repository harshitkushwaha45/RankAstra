import React from 'react';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { FaqAccordionSection } from '@/components/sections/FaqAccordionSection';
import { PageHeader } from '@/components/ui/PageHeader';

export const FaqPage: React.FC = () => {
  useDocumentTitle({
    title: 'Frequently Asked Questions',
    description:
      'Answers to common questions about RankAstra UPSC & State PCS mentorship plans, bilingual support, Mains answer evaluation and cancellation policy.',
    canonicalPath: '/faq',
  });

  return (
    <>
      <PageHeader
        eyebrow="FAQs"
        breadcrumbLabel="FAQs"
        title="Frequently Asked Questions"
        description="Answers regarding RankAstra mentorship plans, bilingual support and cancellation terms."
      />

      <FaqAccordionSection />
    </>
  );
};
