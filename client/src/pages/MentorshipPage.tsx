import React from 'react';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { PricingSection } from '@/components/sections/PricingSection';
import { PageHeader } from '@/components/ui/PageHeader';

export const MentorshipPage: React.FC = () => {
  useDocumentTitle({
    title: 'UPSC & State PCS Mentorship Programs',
    description:
      'Explore RankAstra Foundation, Edge and Pinnacle mentorship tracks with personalised study roadmaps, Mains answer evaluations and 1-on-1 mentor sessions.',
    canonicalPath: '/mentorship',
  });

  return (
    <>
      <PageHeader
        eyebrow="Mentorship"
        breadcrumbLabel="Mentorship"
        title="UPSC & State PCS Mentorship Programs"
        description="Select Foundation, Edge or Pinnacle to proceed directly to mentorship enrollment."
      />

      <PricingSection sourcePage="mentorship" showComparison={false} hideHeading />
    </>
  );
};
