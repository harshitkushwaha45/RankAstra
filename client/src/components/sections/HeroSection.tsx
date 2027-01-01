import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';

export const HeroSection: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section className="relative overflow-hidden border-b border-[#071D3B]/10 bg-[#FFFCF5] py-12 sm:py-16 lg:py-20">
      <div className="container-shell">
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto max-w-3xl text-center"
        >
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8F620B] sm:text-xs">
            PERSONALISED UPSC &amp; STATE PCS MENTORSHIP
          </p>

          <h1 className="fluid-h1 mt-4 font-serif font-bold text-[#071D3B]">
            Your <span className="text-[#A87512]">Ambition</span>. Our{' '}
            <span className="text-[#A87512]">Mentorship</span>.
            <br />
            Your Path to <span className="text-[#A87512]">Success</span>.
          </h1>

          <p className="fluid-lead mx-auto mt-4 max-w-2xl text-[#596579]">
            Personalised UPSC CSE and State PCS mentorship with structured roadmaps, answer writing
            feedback and direct one-to-one guidance.
          </p>

          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row sm:flex-wrap sm:items-center">
            <Link
              to="/mentorship"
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
        </motion.div>
      </div>
    </section>
  );
};
