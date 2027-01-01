import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Crown, ArrowRight, Compass, Sparkles } from 'lucide-react';
import { SITE_CONFIG } from '@/data/siteConfig';
import { api } from '@/services/api';
import { MentorshipPlanData } from '@/types';
import { formatInr } from '@/utils/formatters';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { MotionReveal } from '@/components/ui/MotionReveal';

interface PricingSectionProps {
  sourcePage?: string;
  showComparison?: boolean;
  hideHeading?: boolean;
}

export const PricingSection: React.FC<PricingSectionProps> = ({
  sourcePage = 'pricing',
  showComparison = true,
  hideHeading = false,
}) => {
  const [plans, setPlans] = useState<MentorshipPlanData[]>(SITE_CONFIG.plans);

  useEffect(() => {
    let active = true;
    api
      .getPlans()
      .then((fetched) => {
        if (active && Array.isArray(fetched) && fetched.length > 0) {
          setPlans(fetched);
        }
      })
      .catch(() => {
        // Fallback smoothly to SITE_CONFIG.plans
      });
    return () => {
      active = false;
    };
  }, []);

  const planIcons = {
    foundation: Compass,
    edge: Sparkles,
    pinnacle: Crown,
  };

  return (
    <section
      id="mentorship-plans"
      className="border-b border-[#071D3B]/10 bg-[#F4F7FB] py-12 sm:py-16"
    >
      <div className="container-shell">
        {!hideHeading && (
          <SectionHeading
            eyebrow="Mentorship & Pricing"
            title="Mentorship Plans"
            description="Select Foundation, Edge or Pinnacle to open a pre-filled mentorship enquiry."
          />
        )}

        {/* Equal-height pricing cards (centered max-w-md when single-column on mobile/tablet) */}
        <div
          className={`${hideHeading ? '' : 'mt-10'} grid grid-cols-1 items-stretch gap-6 min-[980px]:grid-cols-3 lg:gap-7`}
        >
          {plans.map((plan, idx) => {
            const Icon = planIcons[plan.slug] || Compass;
            const isNavy = plan.themeVariant === 'navy-gold';
            const isIvoryGold = plan.themeVariant === 'ivory-gold';

            const cardStyles = isNavy
              ? 'bg-[#071D3B] text-[#FFFCF5] border-2 border-[#C9972B] shadow-elevated'
              : isIvoryGold
              ? 'bg-[#FFFCF5] text-[#172033] border-2 border-[#C9972B] shadow-goldring'
              : 'bg-gradient-to-b from-[#FFFFFF] to-[#EDF3FA] text-[#172033] border border-[#071D3B]/15 shadow-institutional';

            const pricePillStyles = isNavy
              ? 'bg-[#0D2950] border border-[#C9972B]/50 text-[#E3B752]'
              : isIvoryGold
              ? 'bg-[#C9972B] text-[#071D3B]'
              : 'bg-[#071D3B] text-[#FFFCF5]';

            const ctaStyles = isNavy
              ? 'bg-[#C9972B] text-[#071D3B] hover:bg-[#D9AC4A]'
              : 'bg-[#071D3B] text-[#FFFCF5] hover:bg-[#0D2950]';

            const periodSuffix = plan.billingPeriod === '6-months' ? '/ 6 Months' : '/ Month';
            const billingNote =
              plan.billingPeriod === '6-months'
                ? '6-Month Integrated Sprint'
                : 'Monthly Billing • Cancel Anytime';

            return (
              <MotionReveal
                key={plan.slug}
                delay={idx * 0.04}
                className="mx-auto flex w-full max-w-lg min-[980px]:max-w-none"
              >
                <article
                  className={`flex w-full flex-col rounded-[20px] p-6 sm:p-7 transition duration-200 hover:-translate-y-0.5 ${cardStyles}`}
                >
                  {/* Card Header */}
                  <div className="flex items-start gap-3">
                    <div
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                        isNavy
                          ? 'bg-[#0D2950] text-[#E3B752] border border-[#C9972B]/40'
                          : isIvoryGold
                          ? 'bg-[#FDF8EC] text-[#8F620B] border border-[#C9972B]/40'
                          : 'bg-[#E6ECF5] text-[#071D3B]'
                      }`}
                    >
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <h3
                        className={`font-serif text-xl font-bold leading-snug ${
                          isNavy ? 'text-[#FFFCF5]' : 'text-[#071D3B]'
                        }`}
                      >
                        {plan.name}
                      </h3>
                      <p
                        className={`mt-0.5 text-xs font-medium ${
                          isNavy ? 'text-[#E3B752]' : 'text-[#596579]'
                        }`}
                      >
                        {plan.subtitle}
                      </p>
                    </div>
                  </div>

                  {/* Price Banner + Billing Clarity */}
                  <div className={`mt-5 rounded-xl px-4 py-3 text-center ${pricePillStyles}`}>
                    <div>
                      <span className="font-serif text-2xl font-bold tracking-tight sm:text-[26px]">
                        {formatInr(plan.priceInr)}
                      </span>
                      <span className="ml-1.5 text-sm font-medium opacity-95">{periodSuffix}</span>
                    </div>
                    <p
                      className={`mt-1 text-[11px] font-medium ${
                        isNavy
                          ? 'text-[#CBD5E1]'
                          : isIvoryGold
                          ? 'text-[#071D3B]/85'
                          : 'text-[#CBD5E1]'
                      }`}
                    >
                      {billingNote}
                    </p>
                  </div>

                  {/* Features List */}
                  <ul className="mt-6 flex-1 space-y-3">
                    {plan.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2.5 text-sm leading-snug">
                        <span
                          className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${
                            isNavy
                              ? 'bg-[#C9972B]/20 text-[#E3B752]'
                              : isIvoryGold
                              ? 'bg-[#FDF8EC] text-[#8F620B]'
                              : 'bg-[#071D3B]/10 text-[#071D3B]'
                          }`}
                        >
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        </span>
                        <span className={isNavy ? 'text-[#E2E8F0]' : 'text-[#172033]'}>{feat}</span>
                      </li>
                    ))}
                  </ul>

                  {/* Best For Box */}
                  <div
                    className={`mt-6 rounded-xl px-4 py-3 text-xs leading-relaxed ${
                      isNavy
                        ? 'border border-[#C9972B]/30 bg-[#041328] text-[#D6DFEC]'
                        : isIvoryGold
                        ? 'border border-[#C9972B]/30 bg-[#FDF8EC] text-[#172033]'
                        : 'border border-[#071D3B]/10 bg-[#F4F7FB] text-[#172033]'
                    }`}
                  >
                    <strong className={isNavy ? 'text-[#E3B752]' : 'text-[#071D3B]'}>
                      Best for:{' '}
                    </strong>
                    {plan.bestFor}
                  </div>

                  {/* Aligned Bottom CTA */}
                  <div className="mt-6">
                    <Link
                      to={`/mentorship/enroll?plan=${plan.slug}&from=${encodeURIComponent(sourcePage)}`}
                      className={`inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold transition ${ctaStyles}`}
                    >
                      <span>{plan.ctaLabel}</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </div>
                </article>
              </MotionReveal>
            );
          })}
        </div>

        {/* Interactive Plan Comparison Table with Sticky Row Labels */}
        {showComparison && (
          <MotionReveal delay={0.05} className="mt-14">
            <div className="overflow-hidden rounded-[20px] border border-[#071D3B]/12 bg-white shadow-institutional">
              <div className="border-b border-[#071D3B]/10 bg-[#071D3B] px-5 py-5 text-[#FFFCF5] sm:px-6">
                <h3 className="font-serif text-xl font-bold text-[#FFFCF5]">
                  Detailed Mentorship Plan Comparison
                </h3>
                <p className="mt-1 text-xs text-[#CBD5E1]">
                  Compare mentor cadence, answer evaluation, test frequency and billing duration side by side.
                </p>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[660px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#071D3B]/10 bg-[#F4F7FB] text-[#071D3B]">
                      <th
                        scope="col"
                        className="sticky left-0 z-10 bg-[#F4F7FB] px-4 py-4 font-serif font-bold shadow-[2px_0_6px_-4px_rgba(7,29,59,0.2)] sm:px-5"
                      >
                        Mentorship Component
                      </th>
                      <th scope="col" className="px-4 py-4 font-serif font-bold sm:px-5">
                        Foundation
                        <span className="mt-0.5 block font-sans text-xs font-medium text-[#596579]">
                          ₹999 / Month
                        </span>
                      </th>
                      <th scope="col" className="bg-[#FDF8EC] px-4 py-4 font-serif font-bold sm:px-5">
                        Edge
                        <span className="mt-0.5 block font-sans text-xs font-medium text-[#8F620B]">
                          ₹2,499 / Month
                        </span>
                      </th>
                      <th scope="col" className="px-4 py-4 font-serif font-bold sm:px-5">
                        Pinnacle
                        <span className="mt-0.5 block font-sans text-xs font-medium text-[#596579]">
                          ₹14,999 / 6 Months
                        </span>
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#071D3B]/8">
                    {SITE_CONFIG.planComparison.map((row) => (
                      <tr key={row.feature} className="hover:bg-[#FFFCF5]">
                        <th
                          scope="row"
                          className="sticky left-0 z-10 bg-white px-4 py-3.5 font-semibold text-[#071D3B] shadow-[2px_0_6px_-4px_rgba(7,29,59,0.16)] sm:px-5"
                        >
                          {row.feature}
                        </th>
                        <td className="px-4 py-3.5 text-[#596579] sm:px-5">{row.foundation}</td>
                        <td className="bg-[#FDF8EC]/60 px-4 py-3.5 font-medium text-[#172033] sm:px-5">
                          {row.edge}
                        </td>
                        <td className="px-4 py-3.5 font-medium text-[#071D3B] sm:px-5">
                          {row.pinnacle}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="border-t border-[#071D3B]/10 bg-[#F4F7FB]">
                      <td className="sticky left-0 z-10 bg-[#F4F7FB] px-4 py-4 text-xs font-medium text-[#596579] shadow-[2px_0_6px_-4px_rgba(7,29,59,0.16)] sm:px-5">
                        Select any plan to proceed to mentorship enrollment.
                      </td>
                      <td className="px-4 py-4 sm:px-5">
                        <Link
                          to={`/mentorship/enroll?plan=foundation&from=${encodeURIComponent(
                            `${sourcePage}-comparison`
                          )}`}
                          className="inline-flex min-h-[44px] items-center justify-center whitespace-nowrap rounded-xl border border-[#071D3B]/20 bg-white px-3.5 py-2 text-xs font-semibold text-[#071D3B] transition hover:border-[#071D3B]"
                        >
                          Choose Foundation
                        </Link>
                      </td>
                      <td className="bg-[#FDF8EC] px-4 py-4 sm:px-5">
                        <Link
                          to={`/mentorship/enroll?plan=edge&from=${encodeURIComponent(
                            `${sourcePage}-comparison`
                          )}`}
                          className="inline-flex min-h-[44px] items-center justify-center whitespace-nowrap rounded-xl bg-[#C9972B] px-3.5 py-2 text-xs font-semibold text-[#071D3B] transition hover:bg-[#B88821]"
                        >
                          Choose Edge
                        </Link>
                      </td>
                      <td className="px-4 py-4 sm:px-5">
                        <Link
                          to={`/mentorship/enroll?plan=pinnacle&from=${encodeURIComponent(
                            `${sourcePage}-comparison`
                          )}`}
                          className="inline-flex min-h-[44px] items-center justify-center whitespace-nowrap rounded-xl bg-[#071D3B] px-3.5 py-2 text-xs font-semibold text-[#FFFCF5] transition hover:bg-[#0D2950]"
                        >
                          Choose Pinnacle
                        </Link>
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>
          </MotionReveal>
        )}
      </div>
    </section>
  );
};
