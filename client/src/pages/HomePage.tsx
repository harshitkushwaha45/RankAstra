import React from 'react';
import { SITE_CONFIG } from '@/data/siteConfig';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { HeroSection } from '@/components/sections/HeroSection';
import { MentorSection } from '@/components/sections/MentorSection';
import { PyqSpotlightSection } from '@/components/sections/PyqSpotlightSection';
import { PricingSection } from '@/components/sections/PricingSection';
import { StorePreviewSection } from '@/components/sections/StorePreviewSection';

export const HomePage: React.FC = () => {
  useDocumentTitle({
    title: "RankAstra – The Aspirant's Edge | Personalised UPSC & State PCS Mentorship",
    description:
      'Prepare for UPSC CSE and State PCS with 1-on-1 mentorship from Dr. Piyush Kumar Maurya and bilingual UPSC Prelims PYQ practice (1995–2026).',
    canonicalPath: '/',
  });

  const organizationSchema = {
    '@context': 'https://schema.org',
    '@type': 'EducationalOrganization',
    name: SITE_CONFIG.brand.name,
    alternateName: SITE_CONFIG.brand.tagline,
    description: SITE_CONFIG.brand.description,
    url: SITE_CONFIG.brand.siteUrl,
    founder: {
      '@type': 'Person',
      name: SITE_CONFIG.founder.name,
      jobTitle: SITE_CONFIG.founder.shortDesignation,
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
      />

      <HeroSection />
      <MentorSection compact showCta />
      <PyqSpotlightSection />
      <PricingSection sourcePage="home" showComparison={false} />
      <StorePreviewSection />
    </>
  );
};
