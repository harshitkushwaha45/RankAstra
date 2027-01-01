import React from 'react';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { MentorSection } from '@/components/sections/MentorSection';
import { PageHeader } from '@/components/ui/PageHeader';

export const AboutPage: React.FC = () => {
  useDocumentTitle({
    title: 'About Us & Meet Your Mentor',
    description:
      'Learn about RankAstra and founder Dr. Piyush Kumar Maurya (Ph.D. Scholar in International Studies, JNU; UGC-NET/JRF in History; 7 UPSC Mains & 3 Interview appearances).',
    canonicalPath: '/about',
  });

  return (
    <>
      <PageHeader
        eyebrow="About"
        breadcrumbLabel="About Us"
        title="About RankAstra & Leadership"
        description="Structured one-to-one UPSC CSE and State PCS mentorship founded by Dr. Piyush Kumar Maurya."
      />

      <MentorSection showCta={false} />
    </>
  );
};
