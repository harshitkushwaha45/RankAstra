import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useEnquiryModal } from '@/hooks/useEnquiryModal';

export const FinalCtaSection: React.FC = () => {
  const { openEnquiryModal } = useEnquiryModal();

  return (
    <section className="relative overflow-hidden bg-[#071D3B] py-16 text-[#FFFCF5] sm:py-20">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#A87512] via-[#C9972B] to-[#A87512]"
      />
      <div className="container-shell relative text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#E3B752]">
          RankAstra &bull; The Aspirant&rsquo;s Edge
        </p>
        <h2 className="fluid-h2 mx-auto mt-3 max-w-3xl font-serif font-bold text-[#FFFCF5]">
          Your Preparation Deserves Personal Attention.
        </h2>
        <p className="fluid-lead mx-auto mt-4 max-w-2xl text-[#D6DFEC]">
          Take the next step towards a structured, focused and personalised UPSC preparation
          journey with RankAstra.
        </p>

        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row sm:items-center">
          <Link
            to="/pricing"
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#C9972B] px-6 py-3 text-sm font-semibold text-[#071D3B] transition hover:bg-[#D9AC4A]"
          >
            <span>Explore Our Plans</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>

          <button
            type="button"
            onClick={() => openEnquiryModal('edge', 'final-cta')}
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-[#FFFCF5]/30 bg-[#0D2950] px-6 py-3 text-sm font-semibold text-[#FFFCF5] transition hover:border-[#C9972B]"
          >
            <span>Enquire Now</span>
          </button>
        </div>
      </div>
    </section>
  );
};
