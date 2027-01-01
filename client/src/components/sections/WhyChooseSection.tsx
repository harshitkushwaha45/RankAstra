import React from 'react';
import {
  BarChart3,
  BookOpenCheck,
  ClipboardCheck,
  FilePenLine,
  Route,
  Users,
} from 'lucide-react';
import { SITE_CONFIG } from '@/data/siteConfig';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { MotionReveal } from '@/components/ui/MotionReveal';

const ICON_MAP = {
  ClipboardCheck,
  Route,
  Users,
  FilePenLine,
  BarChart3,
  BookOpenCheck,
};

export const WhyChooseSection: React.FC = () => {
  return (
    <section className="border-b border-[#071D3B]/10 bg-[#F4F7FB] py-16 sm:py-20">
      <div className="container-shell">
        <SectionHeading
          eyebrow="Every RankAstra Aspirant Gets"
          title="Why Choose RankAstra?"
          description="Structured, mentor-led preparation designed to replace guesswork with diagnostic clarity and measurable progress."
        />

        {/* Cohesive 3x2 Institutional Ledger Matrix with uniform 1px hairline gaps */}
        <MotionReveal className="mt-12">
          <div className="grid gap-px overflow-hidden rounded-[20px] border border-[#071D3B]/12 bg-[#071D3B]/12 shadow-institutional sm:grid-cols-2 lg:grid-cols-3">
            {SITE_CONFIG.whyChooseFeatures.map((feature) => {
              const Icon = ICON_MAP[feature.iconName];
              return (
                <article
                  key={feature.step}
                  className="group relative flex flex-col bg-white p-6 transition-colors duration-200 hover:bg-[#FDF8EC] sm:p-7"
                >
                  {/* Top gold hover accent */}
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 top-0 h-[3px] bg-transparent transition-colors group-hover:bg-[#C9972B]"
                  />

                  <div className="flex items-center justify-between">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#071D3B]/12 bg-[#F4F7FB] text-[#071D3B] transition group-hover:border-[#C9972B] group-hover:bg-[#071D3B] group-hover:text-[#E3B752]">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <span className="font-serif text-xl font-bold text-[#8F620B]/80">
                      {feature.step}
                    </span>
                  </div>

                  <h3 className="mt-5 font-serif text-xl font-bold text-[#071D3B]">
                    {feature.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#596579]">
                    {feature.description}
                  </p>
                </article>
              );
            })}
          </div>
        </MotionReveal>
      </div>
    </section>
  );
};
