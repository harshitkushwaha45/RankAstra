import React from 'react';
import { CheckCircle2, ArrowRight } from 'lucide-react';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { useEnquiryModal } from '@/hooks/useEnquiryModal';
import { WhyChooseSection } from '@/components/sections/WhyChooseSection';
import { HowItWorksSection } from '@/components/sections/HowItWorksSection';
import { PricingSection } from '@/components/sections/PricingSection';
import { FinalCtaSection } from '@/components/sections/FinalCtaSection';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { PageHeader } from '@/components/ui/PageHeader';

export const MentorshipPage: React.FC = () => {
  const { openEnquiryModal } = useEnquiryModal();

  useDocumentTitle({
    title: 'UPSC & State PCS Mentorship Programs',
    description:
      'Explore RankAstra Foundation, Edge and Pinnacle mentorship programs featuring diagnostic assessment, personalised study roadmaps, Mains answer reviews and one-to-one mentor sessions.',
    canonicalPath: '/mentorship',
  });

  const tracks = [
    {
      stage: 'Beginners & College Students',
      plan: 'foundation' as const,
      recommendedName: 'RankAstra Foundation',
      points: [
        'Structured NCERT-to-standard textbook transition',
        'Weekly doubt sessions & answer writing workshops',
        'Source clarity before accumulating redundant notes',
      ],
    },
    {
      stage: 'Serious Prelims, Mains & Repeaters',
      plan: 'edge' as const,
      recommendedName: 'RankAstra Edge',
      points: [
        '2 monthly mentor sessions + 4 Mains answer reviews',
        '1 full-length test monthly with performance tracking',
        'Priority 24-hour doubt resolution & weekly CA digest',
      ],
    },
    {
      stage: 'Rank-Focused, Mains & Interview Stage',
      plan: 'pinnacle' as const,
      recommendedName: 'RankAstra Pinnacle',
      points: [
        '4 monthly mentor sessions + 8 Mains answer reviews',
        '2 full-length tests monthly + Prelims-Mains integration',
        'Mock Interview & DAF review with priority booking',
      ],
    },
  ];

  return (
    <>
      <PageHeader
        eyebrow="Mentorship Programs"
        breadcrumbLabel="Mentorship"
        title="Personalised Guidance Mapped to Your Preparation Stage"
        description="Whether you are building fundamentals alongside college or refining Mains answers and DAF strategy, each RankAstra track pairs individual diagnostic clarity with continuous accountability."
      />

      <section className="border-b border-[#071D3B]/10 bg-[#FFFCF5] py-14 sm:py-16">
        <div className="container-shell">
          <SectionHeading
            eyebrow="Preparation Tracks"
            title="Find the Mentorship Structure That Fits Your Stage"
          />

          <div className="mt-10 grid gap-6 lg:grid-cols-3">
            {tracks.map((track) => (
              <div
                key={track.stage}
                className="flex flex-col rounded-2xl border border-[#071D3B]/12 bg-white p-6 shadow-institutional"
              >
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#8F620B]">
                  {track.recommendedName}
                </p>
                <h3 className="mt-1.5 font-serif text-xl font-bold text-[#071D3B]">
                  {track.stage}
                </h3>
                <ul className="mt-4 flex-1 space-y-2.5 text-sm text-[#596579]">
                  {track.points.map((pt) => (
                    <li key={pt} className="flex items-start gap-2.5">
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#8F620B]"
                        aria-hidden="true"
                      />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
                <button
                  type="button"
                  onClick={() => openEnquiryModal(track.plan, 'mentorship-tracks')}
                  className="mt-6 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#071D3B] bg-[#071D3B] px-4 py-2.5 text-sm font-semibold text-[#FFFCF5] transition hover:bg-[#0D2950]"
                >
                  <span>Enquire for {track.recommendedName}</span>
                  <ArrowRight className="h-4 w-4 text-[#C9972B]" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      <WhyChooseSection />
      <HowItWorksSection />
      <PricingSection sourcePage="mentorship" showComparison />
      <FinalCtaSection />
    </>
  );
};
