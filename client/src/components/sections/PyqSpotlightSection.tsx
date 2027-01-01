import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpenCheck, Languages } from 'lucide-react';
import { PYQ_PRODUCT_DETAILS } from '@/data/catalogueConfig';
import { PyqActions } from '@/components/common/PyqActions';

export const PyqSpotlightSection: React.FC = () => {
  return (
    <section
      aria-labelledby="pyq-spotlight-heading"
      className="border-b border-[#C9972B]/25 bg-[#071D3B] py-8 text-[#FFFCF5] sm:py-10"
    >
      <div className="container-shell">
        <div className="grid items-center gap-6 rounded-[20px] border border-[#C9972B]/35 bg-[#0D2950] p-5 sm:p-7 lg:grid-cols-12 lg:gap-8">
          {/* Left: Clear Reading Order (Label -> Heading -> Single Sentence -> Bilingual/Coverage Note) */}
          <div className="lg:col-span-7">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#C9972B]/45 bg-[#071D3B] px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.15em] text-[#E3B752]">
                <BookOpenCheck className="h-3.5 w-3.5" aria-hidden="true" />
                {PYQ_PRODUCT_DETAILS.badge}
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-medium text-[#CBD5E1]">
                <Languages className="h-3.5 w-3.5 text-[#C9972B]" aria-hidden="true" />
                <span lang="en">English</span> &amp; <span lang="hi">हिन्दी</span>
              </span>
            </div>

            <h2
              id="pyq-spotlight-heading"
              className="mt-3 font-serif text-2xl font-bold text-[#FFFCF5] sm:text-3xl"
            >
              {PYQ_PRODUCT_DETAILS.title}
            </h2>

            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#E2E8F0] sm:text-base">
              {PYQ_PRODUCT_DETAILS.shortDescription}
            </p>

            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#CBD5E1]">
              <span>1995–2026 Prelims GS Paper I</span>
              <span aria-hidden="true">&bull;</span>
              <span>300 Free Questions</span>
              <span aria-hidden="true">&bull;</span>
              <span>₹99 Lifetime Access</span>
            </div>
          </div>

          {/* Right: Two Distinct Actions (Free Sample Primary) */}
          <div className="lg:col-span-5 lg:flex lg:flex-col lg:items-end">
            <div className="w-full">
              <PyqActions variant="on-dark" compact />
              <div className="mt-3">
                <Link
                  to="/pyq"
                  className="inline-flex min-h-[36px] items-center gap-1.5 text-xs font-semibold text-[#E3B752] hover:underline"
                >
                  <span>See full syllabus coverage &amp; details</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
