import React, { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Check, CheckCircle2, Copy, MessageCircle, Smartphone } from 'lucide-react';
import { PYQ_PAYMENT_CONFIG } from '@/data/catalogueConfig';
import { PLAN_MAP, SITE_CONFIG } from '@/data/siteConfig';
import { PlanSlug } from '@/types';
import { buildWhatsappLink, formatInr } from '@/utils/formatters';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { EnquiryForm } from '@/components/common/EnquiryForm';
import { PageHeader } from '@/components/ui/PageHeader';

const isPlanSlug = (val: string | null): val is PlanSlug =>
  val === 'foundation' || val === 'edge' || val === 'pinnacle';

export const MentorshipEnrollPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const planParam = searchParams.get('plan');
  const [selectedPlan, setSelectedPlan] = useState<PlanSlug>(
    isPlanSlug(planParam) ? planParam : 'edge'
  );
  const [copiedUpi, setCopiedUpi] = useState(false);

  useEffect(() => {
    if (isPlanSlug(planParam) && planParam !== selectedPlan) {
      setSelectedPlan(planParam);
    }
  }, [planParam, selectedPlan]);

  const handlePlanChange = useCallback(
    (plan: PlanSlug) => {
      setSelectedPlan(plan);
      if (searchParams.get('plan') !== plan) {
        setSearchParams({ plan }, { replace: true });
      }
    },
    [searchParams, setSearchParams]
  );

  const activePlan = PLAN_MAP[selectedPlan] || PLAN_MAP.edge;

  useDocumentTitle({
    title: `Enroll in ${activePlan.name} — RankAstra Mentorship`,
    description:
      'Complete direct UPI enrollment for RankAstra UPSC & State PCS Mentorship (Foundation ₹999/mo, Edge ₹2,499/mo, Pinnacle ₹14,999/6 months).',
    canonicalPath: '/mentorship/enroll',
  });

  const upiDeepLink = PYQ_PAYMENT_CONFIG.upiId
    ? `upi://pay?pa=${encodeURIComponent(PYQ_PAYMENT_CONFIG.upiId)}&pn=${encodeURIComponent(
        PYQ_PAYMENT_CONFIG.beneficiaryName
      )}&am=${activePlan.priceInr}&cu=INR&tn=${encodeURIComponent(activePlan.name)}`
    : '';

  const handleCopyUpi = async () => {
    try {
      await navigator.clipboard.writeText(PYQ_PAYMENT_CONFIG.upiId);
      setCopiedUpi(true);
      window.setTimeout(() => setCopiedUpi(false), 2000);
    } catch {
      // Ignore clipboard failures
    }
  };

  const mentorshipWhatsappUrl =
    buildWhatsappLink(SITE_CONFIG.contact.whatsappNumber, {
      type: 'mentorship',
      planLabel: `${activePlan.name} (${activePlan.billingLabel})`,
    }) || SITE_CONFIG.contact.whatsappBaseUrl;

  return (
    <>
      <PageHeader
        eyebrow="Direct Mentorship Enrollment"
        breadcrumbLabel="Get Mentorship"
        title="Join RankAstra 1-on-1 Mentorship"
        description="Choose your mentorship plan, pay the fee via UPI QR or UPI ID, and submit your UTR reference to schedule onboarding."
      />

      <section className="py-10 sm:py-14">
        <div className="container-shell">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
            {/* Left: Plan Switcher + UPI QR Payment Card */}
            <aside className="space-y-6 lg:col-span-5">
              {/* Plan Selector Cards */}
              <div className="rounded-[20px] border border-[#071D3B]/12 bg-white p-5 shadow-institutional">
                <p className="text-xs font-bold uppercase tracking-wider text-[#8F620B]">
                  1. Choose Your Plan
                </p>
                <div className="mt-3 space-y-2.5" role="radiogroup" aria-label="Choose mentorship plan">
                  {SITE_CONFIG.plans.map((plan) => {
                    const isSelected = plan.slug === selectedPlan;
                    return (
                      <button
                        key={plan.slug}
                        type="button"
                        role="radio"
                        aria-checked={isSelected}
                        onClick={() => handlePlanChange(plan.slug)}
                        className={`flex w-full items-center justify-between gap-3 rounded-xl border p-3.5 text-left transition ${
                          isSelected
                            ? 'border-[#C9972B] bg-[#FDF8EC] shadow-sm'
                            : 'border-[#071D3B]/12 bg-[#FFFCF5] hover:border-[#071D3B]/35'
                        }`}
                      >
                        <div>
                          <p className="font-serif text-sm font-bold text-[#071D3B]">{plan.name}</p>
                          <p className="mt-0.5 text-xs text-[#596579]">{plan.subtitle}</p>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="font-serif text-base font-bold text-[#071D3B]">
                            {formatInr(plan.priceInr)}
                          </p>
                          <p className="text-[11px] font-medium text-[#596579]">
                            {plan.billingPeriod === '6-months' ? '6 Months' : 'per month'}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>

                <ul className="mt-4 space-y-1.5 border-t border-[#071D3B]/10 pt-3.5 text-xs text-[#172033]">
                  {activePlan.features.slice(0, 4).map((feat) => (
                    <li key={feat} className="flex items-start gap-2">
                      <CheckCircle2
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#8F620B]"
                        aria-hidden="true"
                      />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* UPI QR Payment Box */}
              <div className="rounded-[20px] border border-[#071D3B]/12 bg-[#F4F7FB] p-5 shadow-institutional">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#071D3B]">
                    2. Pay via UPI
                  </p>
                  <span className="rounded-md border border-[#C9972B]/50 bg-[#FDF8EC] px-2.5 py-0.5 text-xs font-bold text-[#071D3B]">
                    {formatInr(activePlan.priceInr)}
                  </span>
                </div>

                <div className="mt-4 text-center">
                  <p className="text-xs font-semibold text-[#071D3B]">
                    Payee: {PYQ_PAYMENT_CONFIG.beneficiaryName}
                  </p>
                  <div className="mx-auto mt-2.5 inline-block rounded-2xl border border-[#071D3B]/15 bg-white p-3 shadow-sm">
                    <picture>
                      {PYQ_PAYMENT_CONFIG.upiQrWebpUrl && (
                        <source srcSet={PYQ_PAYMENT_CONFIG.upiQrWebpUrl} type="image/webp" />
                      )}
                      <img
                        src={PYQ_PAYMENT_CONFIG.upiQrImageUrl}
                        alt={`UPI QR code for ${PYQ_PAYMENT_CONFIG.beneficiaryName} (${PYQ_PAYMENT_CONFIG.upiId})`}
                        width={200}
                        height={200}
                        className="h-44 w-44 rounded-lg object-contain sm:h-48 sm:w-48"
                      />
                    </picture>
                  </div>

                  <p className="mt-2 text-[11px] font-medium text-[#596579]">
                    Scan to pay {formatInr(activePlan.priceInr)} for {activePlan.shortName}
                  </p>

                  <div className="mt-3 flex items-center justify-between gap-2 rounded-xl border border-[#071D3B]/15 bg-white px-3 py-2">
                    <div className="min-w-0 text-left">
                      <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#596579]">
                        UPI ID
                      </span>
                      <span className="block truncate font-mono text-xs font-semibold text-[#071D3B] select-all">
                        {PYQ_PAYMENT_CONFIG.upiId}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => void handleCopyUpi()}
                      className="inline-flex min-h-[34px] shrink-0 items-center gap-1 rounded-lg border border-[#071D3B]/15 bg-[#F4F7FB] px-2.5 py-1 text-[11px] font-semibold text-[#071D3B] hover:border-[#C9972B]"
                    >
                      {copiedUpi ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5 text-[#8F620B]" aria-hidden="true" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>

                  {upiDeepLink && (
                    <a
                      href={upiDeepLink}
                      className="mt-3 inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl border border-[#071D3B]/20 bg-white px-3.5 py-2 text-xs font-semibold text-[#071D3B] transition hover:border-[#C9972B] hover:bg-[#FDF8EC]"
                    >
                      <Smartphone className="h-3.5 w-3.5 text-[#8F620B]" aria-hidden="true" />
                      <span>Open in UPI App &middot; {formatInr(activePlan.priceInr)}</span>
                    </a>
                  )}
                </div>
              </div>
            </aside>

            {/* Right: Direct Enrollment & UTR Form */}
            <div className="rounded-[20px] border border-[#071D3B]/12 bg-white p-6 shadow-institutional sm:p-8 lg:col-span-7">
              <p className="text-xs font-bold uppercase tracking-wider text-[#8F620B]">
                3. Submit Enrollment &amp; UTR Details
              </p>
              <h2 className="mt-1 font-serif text-xl font-bold text-[#071D3B] sm:text-2xl">
                Confirm Your {activePlan.name} Seat
              </h2>

              <div className="mt-5">
                <EnquiryForm
                  mode="direct-enrollment"
                  initialPlan={selectedPlan}
                  sourcePage="mentorship-enroll"
                  onPlanChange={handlePlanChange}
                />
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#071D3B]/10 pt-4 text-xs text-[#596579]">
                <span>
                  Have questions before joining?{' '}
                  <Link to={`/contact?plan=${selectedPlan}`} className="font-semibold text-[#071D3B] underline">
                    Ask via Contact Enquiry
                  </Link>
                </span>

                <a
                  href={mentorshipWhatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-semibold text-[#8F620B] hover:underline"
                >
                  <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Chat on WhatsApp</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
