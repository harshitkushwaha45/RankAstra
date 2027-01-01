import React from 'react';
import { BookOpenCheck, Compass, ShieldCheck, Users } from 'lucide-react';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { MentorSection } from '@/components/sections/MentorSection';
import { FinalCtaSection } from '@/components/sections/FinalCtaSection';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { PageHeader } from '@/components/ui/PageHeader';

export const AboutPage: React.FC = () => {
  useDocumentTitle({
    title: 'About Us & Meet Your Mentor',
    description:
      'Learn about RankAstra – The Aspirant’s Edge and founder Dr. Piyush Kumar Maurya (Ph.D. Scholar in International Studies, JNU; UGC-NET/JRF in History; 7 UPSC Mains & 3 Interview appearances).',
    canonicalPath: '/about',
  });

  const pillars = [
    {
      icon: Users,
      title: 'True One-to-One Mentorship',
      text: 'Civil services preparation differs vastly between a first-year college aspirant, a working professional and a Mains repeater. Mentorship should reflect individual reality.',
    },
    {
      icon: Compass,
      title: 'Source Discipline Over Material Overload',
      text: 'Rather than multiplying books and PDFs, RankAstra prioritises minimal standard texts paired with disciplined revision cycles.',
    },
    {
      icon: BookOpenCheck,
      title: 'Consistent Answer & Test Evaluation',
      text: 'Writing clarity develops only through structured feedback on demand comprehension, framing, substantiation and time management.',
    },
    {
      icon: ShieldCheck,
      title: 'Transparent No-Lock-In Approach',
      text: 'Clear monthly and six-month structures with honest academic expectations and no exaggerated guarantees.',
    },
  ];

  return (
    <>
      <PageHeader
        eyebrow="About RankAstra"
        breadcrumbLabel="About Us"
        title="Focused Academic Mentorship for Civil Services Aspirants"
        description="RankAstra – The Aspirant’s Edge is built on structured diagnosis, realistic weekly targets and honest one-to-one mentorship for UPSC CSE and State PCS examinations."
      />

      <MentorSection showCta={false} />

      <section className="border-b border-[#071D3B]/10 bg-[#F4F7FB] py-16 sm:py-20">
        <div className="container-shell">
          <SectionHeading
            eyebrow="Academic Philosophy"
            title="How RankAstra Approaches Preparation"
            description="Every institutional decision at RankAstra prioritises long-term clarity over short-term hype."
          />

          <div className="mt-12 grid gap-6 md:grid-cols-2">
            {pillars.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <article
                  key={pillar.title}
                  className="rounded-2xl border border-[#071D3B]/10 bg-white p-6 shadow-institutional"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#071D3B] text-[#C9972B]">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 font-serif text-xl font-bold text-[#071D3B]">
                    {pillar.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#596579]">{pillar.text}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <FinalCtaSection />
    </>
  );
};
