import React, { useState } from 'react';
import { ChevronDown, ArrowRight } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { SITE_CONFIG } from '@/data/siteConfig';
import { SectionHeading } from '@/components/ui/SectionHeading';

interface FaqAccordionSectionProps {
  limit?: number;
  showViewAllLink?: boolean;
}

export const FaqAccordionSection: React.FC<FaqAccordionSectionProps> = ({
  limit,
  showViewAllLink = false,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const [openId, setOpenId] = useState<string | null>(SITE_CONFIG.faqs[0]?.id || null);

  const items = typeof limit === 'number' ? SITE_CONFIG.faqs.slice(0, limit) : SITE_CONFIG.faqs;

  return (
    <section className="border-b border-[#071D3B]/10 bg-[#F4F7FB] py-16 sm:py-20">
      <div className="container-shell">
        <SectionHeading
          eyebrow="Frequently Asked Questions"
          title="Clarity Before You Begin"
          description="Straightforward answers about our mentorship format, languages, evaluation process and cancellation flexibility."
        />

        <div className="mx-auto mt-10 max-w-3xl space-y-3">
          {items.map((faq) => {
            const isOpen = openId === faq.id;
            const panelId = `faq-panel-${faq.id}`;
            const buttonId = `faq-btn-${faq.id}`;

            return (
              <div
                key={faq.id}
                className={`overflow-hidden rounded-2xl border bg-white transition ${
                  isOpen ? 'border-[#C9972B]/60 shadow-institutional' : 'border-[#071D3B]/10'
                }`}
              >
                <h3>
                  <button
                    id={buttonId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpenId(isOpen ? null : faq.id)}
                    className="flex min-h-[56px] w-full items-center justify-between gap-4 px-5 py-4 text-left font-serif text-base font-bold text-[#071D3B] sm:px-6 sm:text-lg"
                  >
                    <span>{faq.question}</span>
                    <ChevronDown
                      className={`h-5 w-5 shrink-0 text-[#8F620B] transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                </h3>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={panelId}
                      role="region"
                      aria-labelledby={buttonId}
                      initial={prefersReducedMotion ? false : { height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={prefersReducedMotion ? undefined : { height: 0, opacity: 0 }}
                      transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="border-t border-[#071D3B]/8 px-5 py-4 text-sm leading-relaxed text-[#596579] sm:px-6">
                        {faq.answer}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>

        {showViewAllLink && (
          <div className="mt-8 text-center">
            <Link
              to="/faq"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#071D3B]/20 bg-white px-5 py-2.5 text-sm font-semibold text-[#071D3B] transition hover:border-[#C9972B]"
            >
              <span>View All Questions</span>
              <ArrowRight className="h-4 w-4 text-[#8F620B]" aria-hidden="true" />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
};
