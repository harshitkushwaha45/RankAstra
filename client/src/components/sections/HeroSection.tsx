import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CalendarCheck2, Target, Users } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import founderPortraitWebp from '@/assets/founder-portrait.webp';
import founderPortraitPng from '@/assets/founder-portrait.png';
import { SITE_CONFIG } from '@/data/siteConfig';

export const HeroSection: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();

  const trustIcons = [Users, CalendarCheck2, Target];

  return (
    <section className="relative overflow-hidden border-b border-[#071D3B]/10 bg-[#FFFCF5] py-10 sm:py-14 lg:py-16">
      <div className="container-shell relative grid items-center gap-10 min-[960px]:grid-cols-12 lg:gap-12">
        {/* Left Column: Editorial Headline, CTAs & Institutional Trust Strip */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="min-[960px]:col-span-7"
        >
          <div className="flex items-center gap-2.5">
            <span className="h-[2px] w-7 bg-[#C9972B]" aria-hidden="true" />
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8F620B] sm:text-xs">
              PERSONALISED UPSC &amp; STATE PCS MENTORSHIP
            </p>
          </div>

          <h1 className="fluid-h1 mt-4 font-serif font-bold text-[#071D3B]">
            Your <span className="text-[#A87512]">Ambition</span>.<br />
            Our <span className="text-[#A87512]">Mentorship</span>.<br />
            Your Path to <span className="text-[#A87512]">Success</span>.
          </h1>

          <p className="fluid-lead mt-4 max-w-xl text-[#596579]">
            Personalised UPSC CSE and State PCS mentorship with structured roadmaps, answer writing
            feedback and direct one-to-one guidance.
          </p>

          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
            <Link
              to="/pricing"
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#071D3B] px-6 py-3 text-sm font-semibold text-[#FFFCF5] shadow-institutional transition hover:bg-[#0D2950]"
            >
              <span>Explore Mentorship Plans</span>
              <ArrowRight className="h-4 w-4 text-[#C9972B]" aria-hidden="true" />
            </Link>

            <a
              href="#meet-your-mentor"
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-[#071D3B]/20 bg-white px-6 py-3 text-sm font-semibold text-[#071D3B] transition hover:border-[#C9972B] hover:bg-[#FDF8EC]"
            >
              <span>Meet Your Mentor</span>
            </a>
          </div>

          {/* Institutional Hairline-Divided Trust Bar */}
          <div className="mt-9 grid grid-cols-1 divide-y divide-[#071D3B]/10 border-y border-[#071D3B]/12 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
            {SITE_CONFIG.trustIndicators.map((indicator, idx) => {
              const Icon = trustIcons[idx] || Users;
              return (
                <div
                  key={indicator.title}
                  className={`flex items-center gap-2.5 py-3.5 ${
                    idx === 0 ? 'sm:pr-4' : idx === 1 ? 'sm:px-4' : 'sm:pl-4'
                  }`}
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#FDF8EC] text-[#8F620B]">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="text-xs font-semibold leading-snug text-[#071D3B]">
                    {indicator.title.includes('Lock-in') ? (
                      <>
                        Cancel Anytime,{' '}
                        <span className="whitespace-nowrap">No Lock-in</span>
                      </>
                    ) : (
                      indicator.title
                    )}
                  </span>
                </div>
              );
            })}
          </div>
        </motion.div>

        {/* Right Column: Original Founder Portrait Composition */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.99 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
          className="min-[960px]:col-span-5"
        >
          <div className="relative mx-auto max-w-[420px] overflow-hidden rounded-[20px] border border-[#C9972B]/40 bg-[#071D3B] shadow-elevated">
            <div
              aria-hidden="true"
              className="h-1.5 w-full bg-gradient-to-r from-[#A87512] via-[#C9972B] to-[#A87512]"
            />

            <div className="relative p-3 sm:p-4">
              <div className="relative overflow-hidden rounded-2xl border border-[#C9972B]/25 bg-[#041328]">
                <picture>
                  <source srcSet={founderPortraitWebp} type="image/webp" />
                  <img
                    src={founderPortraitPng}
                    alt={`${SITE_CONFIG.founder.name}, ${SITE_CONFIG.founder.designation}`}
                    width={960}
                    height={980}
                    className="aspect-[4/4.1] w-full object-cover object-top"
                  />
                </picture>
              </div>
            </div>

            {/* Identification Panel */}
            <div className="relative z-20 border-t border-[#C9972B]/35 bg-[#041328] px-5 py-4 sm:px-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-serif text-lg font-bold text-[#FFFCF5] sm:text-xl">
                    {SITE_CONFIG.founder.name}
                  </h2>
                  <p className="mt-0.5 text-xs font-medium uppercase tracking-[0.14em] text-[#E3B752]">
                    {SITE_CONFIG.founder.shortDesignation}
                  </p>
                </div>
                <span className="rounded-lg border border-[#C9972B]/40 bg-[#071D3B] px-2.5 py-1 text-[11px] font-medium text-[#FFFCF5]">
                  RankAstra
                </span>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
