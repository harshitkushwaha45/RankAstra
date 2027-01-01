import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpenCheck,
  CheckCircle2,
  KeyRound,
  MessageCircle,
  ShieldCheck,
  ShoppingBag,
} from 'lucide-react';
import { PYQ_PRODUCT_DETAILS, PYQ_ROUTES } from '@/data/catalogueConfig';
import { SITE_CONFIG } from '@/data/siteConfig';
import { pyqApi } from '@/services/api';
import { PyqOverviewStats } from '@/types';
import { buildWhatsappLink } from '@/utils/formatters';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { PageHeader } from '@/components/ui/PageHeader';
import { PyqActions } from '@/components/common/PyqActions';

export const PyqPage: React.FC = () => {
  useDocumentTitle({
    title: 'UPSC PYQ Intelligence — 3,657 Prelims GS Paper I Questions',
    description:
      'Practise 3,657 UPSC Prelims GS Paper I questions (1995–2026) subject-wise and topic-wise in English and हिन्दी, prepared by Dr. Piyush Kumar Maurya.',
    canonicalPath: '/pyq',
  });

  const [overview, setOverview] = useState<PyqOverviewStats | null>(null);

  useEffect(() => {
    let active = true;
    pyqApi
      .getOverview()
      .then((res) => {
        if (active) setOverview(res);
      })
      .catch(() => {
        // Keep static approved details if API temporarily unavailable
      });
    return () => {
      active = false;
    };
  }, []);

  const pyqSupportWhatsapp =
    buildWhatsappLink(SITE_CONFIG.contact.whatsappNumber, { type: 'pyq-support' }) ||
    SITE_CONFIG.contact.whatsappBaseUrl;

  return (
    <>
      <PageHeader
        eyebrow={PYQ_PRODUCT_DETAILS.badge}
        breadcrumbLabel="PYQ Practice"
        title={PYQ_PRODUCT_DETAILS.title}
        description={PYQ_PRODUCT_DETAILS.shortDescription}
        aside={
          <div className="rounded-2xl border border-[#C9972B]/40 bg-white px-5 py-3.5 text-left shadow-sm">
            <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-[#8F620B]">
              {overview ? `${overview.totalBilingual.toLocaleString('en-IN')} Bilingual PYQs` : 'Separate Question Bank'}
            </p>
            <p className="mt-0.5 font-serif text-xl font-bold text-[#071D3B]">
              ₹99 <span className="font-sans text-xs font-medium text-[#596579]">once · lifetime</span>
            </p>
            <p className="text-xs text-[#596579]">
              Includes {overview?.freeSampleCount ?? 300} free sample questions
            </p>
          </div>
        }
      />

      <section className="border-b border-[#071D3B]/10 bg-[#FFFCF5] py-12 sm:py-16">
        <div className="container-shell">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
            {/* Left: Complete Specifications Ledger */}
            <div className="rounded-[20px] border border-[#071D3B]/12 bg-white shadow-institutional lg:col-span-7">
              <div className="rounded-t-[19px] border-b border-[#071D3B]/10 bg-[#071D3B] px-6 py-5 text-[#FFFCF5]">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#E3B752]">
                  Approved Product Specifications
                </p>
                <h2 className="mt-1 font-serif text-2xl font-bold text-[#FFFCF5]">
                  Inside {PYQ_PRODUCT_DETAILS.title}
                </h2>
              </div>

              <dl className="divide-y divide-[#071D3B]/8">
                {PYQ_PRODUCT_DETAILS.rows.map((row) => (
                  <div
                    key={row.label}
                    className="grid gap-1.5 px-6 py-4 sm:grid-cols-12 sm:items-start sm:gap-4"
                  >
                    <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-[#8F620B] sm:col-span-4 sm:pt-0.5">
                      {row.label}
                    </dt>
                    <dd className="text-sm font-medium leading-relaxed text-[#172033] sm:col-span-8">
                      {row.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            {/* Right: Free Sample & Full Access Entry */}
            <div className="space-y-6 lg:col-span-5">
              <div
                data-protect-bottom-right="true"
                className="rounded-[20px] border-2 border-[#C9972B] bg-white p-6 shadow-goldring sm:p-7"
              >
                <div className="flex items-center gap-2.5 text-[#071D3B]">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FDF8EC] text-[#8F620B]">
                    <BookOpenCheck className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8F620B]">
                      Native RankAstra Practice Workspace
                    </p>
                    <h2 className="font-serif text-xl font-bold text-[#071D3B]">
                      Start with 300 Questions Free
                    </h2>
                  </div>
                </div>

                <ul className="mt-5 space-y-2.5 text-sm text-[#172033]">
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#8F620B]" aria-hidden="true" />
                    <span>50 questions each across 6 core GS subjects (300 sample total)</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#8F620B]" aria-hidden="true" />
                    <span>Instant EN / हिन्दी switching, original diagrams and elimination tricks</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#8F620B]" aria-hidden="true" />
                    <span>Full 3,657-question archive (1995–2026) via verified ₹99 access code</span>
                  </li>
                </ul>

                <div className="mt-6">
                  <PyqActions variant="on-light" showSubNote />
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#071D3B]/10 pt-4 text-xs">
                  <Link
                    to={PYQ_ROUTES.fullPractice}
                    className="inline-flex min-h-[36px] items-center gap-1.5 font-semibold text-[#071D3B] hover:text-[#8F620B]"
                  >
                    <KeyRound className="h-3.5 w-3.5 text-[#8F620B]" aria-hidden="true" />
                    <span>Already Have a Code? Resume Full Practice</span>
                  </Link>

                  <a
                    href={pyqSupportWhatsapp}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[36px] items-center gap-1.5 font-semibold text-[#8F620B] hover:underline"
                  >
                    <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>PYQ Support</span>
                  </a>
                </div>
              </div>

              {/* Mentorship & Store Cross-Links */}
              <div className="rounded-2xl border border-[#071D3B]/12 bg-white p-5 shadow-sm">
                <div className="flex items-start gap-3">
                  <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#8F620B]" aria-hidden="true" />
                  <div>
                    <h3 className="font-serif text-base font-bold text-[#071D3B]">
                      Need 1-on-1 UPSC Mentorship Alongside PYQs?
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#596579]">
                      Explore RankAstra’s Foundation (₹999/mo), Edge (₹2,499/mo) and Pinnacle
                      (₹14,999/6 mo) programs.
                    </p>
                    <div className="mt-3 flex flex-wrap gap-4 text-xs">
                      <Link
                        to="/mentorship"
                        className="inline-flex items-center gap-1 font-semibold text-[#071D3B] hover:text-[#8F620B]"
                      >
                        <span>Explore Mentorship</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                      <Link
                        to="/store/upsc-pyq-intelligence"
                        className="inline-flex items-center gap-1 font-semibold text-[#8F620B] hover:underline"
                      >
                        <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>View in Store</span>
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
