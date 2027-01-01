import React from 'react';
import { useSearchParams } from 'react-router-dom';
import { Mail, Phone, MapPin, Clock, MessageCircle } from 'lucide-react';
import { EnquiryForm } from '@/components/common/EnquiryForm';
import { SITE_CONFIG } from '@/data/siteConfig';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { PlanSlug } from '@/types';
import { buildWhatsappLink } from '@/utils/formatters';
import { PageHeader } from '@/components/ui/PageHeader';

const isPlanSlug = (val: string | null): val is PlanSlug =>
  val === 'foundation' || val === 'edge' || val === 'pinnacle';

export const ContactPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const planParam = searchParams.get('plan');
  const initialPlan: PlanSlug = isPlanSlug(planParam) ? planParam : 'edge';

  useDocumentTitle({
    title: 'Contact & Mentorship Enquiry',
    description:
      'Submit your UPSC or State PCS mentorship enquiry to RankAstra or connect directly by phone, email or WhatsApp.',
    canonicalPath: '/contact',
  });

  const mentorshipWhatsappUrl = buildWhatsappLink(SITE_CONFIG.contact.whatsappNumber, {
    type: 'mentorship',
    planLabel: initialPlan ? `${initialPlan.charAt(0).toUpperCase()}${initialPlan.slice(1)}` : undefined,
  });
  const pyqWhatsappUrl = buildWhatsappLink(SITE_CONFIG.contact.whatsappNumber, {
    type: 'pyq-support',
  });
  const hasDirectDetails = Boolean(
    SITE_CONFIG.contact.email ||
      SITE_CONFIG.contact.phone ||
      mentorshipWhatsappUrl ||
      SITE_CONFIG.contact.address ||
      SITE_CONFIG.contact.officeHours
  );

  return (
    <>
      <PageHeader
        eyebrow="Contact"
        breadcrumbLabel="Contact"
        title="Contact & Mentorship Enquiry"
        description="Submit your enquiry below or reach RankAstra directly via phone, email or WhatsApp."
      />

      <section className="py-10 sm:py-14">
        <div className="container-shell">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
            {/* Enquiry Form */}
            <div className="rounded-[20px] border border-[#071D3B]/10 bg-white p-6 shadow-institutional sm:p-8 lg:col-span-8">
              <h2 className="font-serif text-xl font-bold text-[#071D3B] sm:text-2xl">
                Mentorship Enquiry Form
              </h2>
              <p className="mt-1 text-xs text-[#596579] sm:text-sm">
                Fields marked with <span className="text-red-700">*</span> are required.
              </p>

              <div className="mt-5">
                <EnquiryForm initialPlan={initialPlan} sourcePage="contact-page" />
              </div>
            </div>

            {/* Direct Contact Channels */}
            {hasDirectDetails && (
              <aside
                data-protect-bottom-right="true"
                className="rounded-[20px] border border-[#071D3B]/10 bg-white p-6 shadow-institutional lg:col-span-4"
              >
                <h2 className="font-serif text-lg font-bold text-[#071D3B]">
                  Direct Contact Channels
                </h2>
                <div className="mt-4 space-y-2.5 text-sm text-[#172033]">
                  {SITE_CONFIG.contact.email && (
                    <a
                      href={SITE_CONFIG.contact.emailHref}
                      className="flex min-h-[44px] items-center gap-3 rounded-xl border border-[#071D3B]/10 px-3.5 py-2 transition hover:border-[#C9972B] hover:text-[#8F620B]"
                    >
                      <Mail className="h-4 w-4 shrink-0 text-[#8F620B]" aria-hidden="true" />
                      <span className="break-all font-medium">{SITE_CONFIG.contact.email}</span>
                    </a>
                  )}
                  {SITE_CONFIG.contact.phone && (
                    <a
                      href={SITE_CONFIG.contact.phoneHref}
                      className="flex min-h-[44px] items-center gap-3 rounded-xl border border-[#071D3B]/10 px-3.5 py-2 transition hover:border-[#C9972B] hover:text-[#8F620B]"
                    >
                      <Phone className="h-4 w-4 shrink-0 text-[#8F620B]" aria-hidden="true" />
                      <span className="font-medium">{SITE_CONFIG.contact.phone}</span>
                    </a>
                  )}
                  {mentorshipWhatsappUrl && (
                    <a
                      href={mentorshipWhatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex min-h-[44px] items-center gap-3 rounded-xl bg-[#071D3B] px-3.5 py-2.5 font-semibold text-[#FFFCF5] transition hover:bg-[#0D2950]"
                    >
                      <MessageCircle
                        className="h-4 w-4 shrink-0 text-[#C9972B]"
                        aria-hidden="true"
                      />
                      <span>WhatsApp for Mentorship</span>
                    </a>
                  )}
                  {pyqWhatsappUrl && (
                    <a
                      href={pyqWhatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex min-h-[44px] items-center gap-3 rounded-xl border border-[#C9972B]/45 bg-[#FDF8EC] px-3.5 py-2.5 text-xs font-semibold text-[#071D3B] transition hover:border-[#C9972B]"
                    >
                      <MessageCircle
                        className="h-4 w-4 shrink-0 text-[#8F620B]"
                        aria-hidden="true"
                      />
                      <span>WhatsApp for PYQ &amp; Store</span>
                    </a>
                  )}
                  {SITE_CONFIG.contact.address && (
                    <p className="flex items-start gap-3">
                      <MapPin
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#8F620B]"
                        aria-hidden="true"
                      />
                      <span>{SITE_CONFIG.contact.address}</span>
                    </p>
                  )}
                  {SITE_CONFIG.contact.officeHours && (
                    <p className="flex items-start gap-3">
                      <Clock
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#8F620B]"
                        aria-hidden="true"
                      />
                      <span>{SITE_CONFIG.contact.officeHours}</span>
                    </p>
                  )}
                </div>
              </aside>
            )}
          </div>
        </div>
      </section>
    </>
  );
};
