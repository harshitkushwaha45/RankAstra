import React, { useState } from 'react';
import { ClipboardList, Compass, LineChart, Layers } from 'lucide-react';
import { SITE_CONFIG } from '@/data/siteConfig';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { MotionReveal } from '@/components/ui/MotionReveal';

export const HowItWorksSection: React.FC = () => {
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const icons = [Layers, ClipboardList, Compass, LineChart];

  return (
    <section className="border-b border-[#071D3B]/10 bg-[#FFFCF5] py-16 sm:py-20">
      <div className="container-shell">
        <SectionHeading
          eyebrow="Mentorship Process"
          title="How It Works"
          description="Four disciplined steps from selecting your mentorship track to sustained exam readiness."
        />

        {/* Desktop horizontal connected timeline + mobile vertical timeline */}
        <div className="relative mt-12">
          {/* Desktop horizontal connector line */}
          <div
            aria-hidden="true"
            className="absolute left-[12.5%] right-[12.5%] top-9 hidden h-[2px] bg-[#071D3B]/12 lg:block"
          />

          {/* Mobile vertical timeline rail */}
          <div
            aria-hidden="true"
            className="absolute bottom-8 left-[22px] top-8 w-[2px] bg-[#C9972B]/35 lg:hidden"
          />

          <div className="relative flex flex-col gap-5 lg:grid lg:grid-cols-4 lg:gap-6">
            {SITE_CONFIG.howItWorksSteps.map((step, index) => {
              const Icon = icons[index] || Layers;
              const isSelected = activeIndex === index;

              return (
                <MotionReveal key={step.number} delay={index * 0.04} className="relative pl-12 lg:pl-0">
                  {/* Mobile timeline node dot */}
                  <span
                    aria-hidden="true"
                    className={`absolute left-[13px] top-7 z-10 flex h-5 w-5 items-center justify-center rounded-full border-2 lg:hidden ${
                      isSelected
                        ? 'border-[#C9972B] bg-[#071D3B]'
                        : 'border-[#C9972B] bg-[#FFFCF5]'
                    }`}
                  />

                  <button
                    type="button"
                    onClick={() => setActiveIndex(index)}
                    aria-pressed={isSelected}
                    className={`group relative flex h-full w-full flex-col items-start gap-3 rounded-2xl border p-5 text-left transition lg:items-center lg:p-6 lg:text-center ${
                      isSelected
                        ? 'border-[#C9972B] bg-[#FDF8EC] shadow-goldring'
                        : 'border-[#071D3B]/10 bg-white shadow-institutional hover:border-[#C9972B]/50'
                    }`}
                  >
                    <div
                      className={`relative z-10 flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border transition lg:h-[72px] lg:w-[72px] ${
                        isSelected
                          ? 'border-[#C9972B] bg-[#071D3B] text-[#E3B752]'
                          : 'border-[#071D3B]/15 bg-[#F4F7FB] text-[#071D3B] group-hover:bg-[#071D3B] group-hover:text-[#E3B752]'
                      }`}
                    >
                      <Icon className="h-5 w-5 lg:h-6 lg:w-6" aria-hidden="true" />
                    </div>

                    <div className="flex-1">
                      <span className="inline-block font-serif text-xs font-bold tracking-widest text-[#8F620B] sm:text-sm">
                        STEP {step.number}
                      </span>
                      <h3 className="mt-1 font-serif text-lg font-bold text-[#071D3B]">
                        {step.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-[#596579]">
                        {step.description}
                      </p>
                    </div>
                  </button>
                </MotionReveal>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
