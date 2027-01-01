import React from 'react';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { SITE_CONFIG } from '@/data/siteConfig';

export const PrivacyPolicyPage: React.FC = () => {
  useDocumentTitle({
    title: 'Privacy Policy',
    description:
      'Read RankAstra’s Privacy Policy detailing how enquiry details and personal information are collected, stored and protected.',
    canonicalPath: '/privacy-policy',
  });

  return (
    <section className="py-12 sm:py-16">
      <div className="container-shell">
        <article className="mx-auto max-w-3xl rounded-[20px] border border-[#071D3B]/10 bg-white p-6 shadow-institutional sm:p-10">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#8F620B]">
            Legal &amp; Governance
          </p>
          <h1 className="fluid-h2 mt-2 font-serif font-bold text-[#071D3B]">Privacy Policy</h1>
          <p className="mt-2 text-xs text-[#596579]">
            Applies to {SITE_CONFIG.brand.name} – {SITE_CONFIG.brand.tagline}
          </p>

          <div className="mt-8 space-y-6 text-sm leading-relaxed text-[#172033]">
            <section>
              <h2 className="font-serif text-lg font-bold text-[#071D3B]">
                1. Information We Collect
              </h2>
              <p className="mt-2">
                When you submit a mentorship enquiry on RankAstra, we collect the information you
                voluntarily provide: your full name, email address, mobile number, target
                examination, target attempt year, preparation level, preferred language, selected
                mentorship plan and any optional preparation note.
              </p>
            </section>

            <section>
              <h2 className="font-serif text-lg font-bold text-[#071D3B]">
                2. Purpose of Collection &amp; Use
              </h2>
              <p className="mt-2">
                Your details are used strictly to evaluate your mentorship enquiry, guide you
                toward the appropriate mentorship track, arrange diagnostic assessment and respond to
                your request. RankAstra does not sell, rent or trade aspirant contact details to
                third-party marketers.
              </p>
            </section>

            <section>
              <h2 className="font-serif text-lg font-bold text-[#071D3B]">
                3. Data Security &amp; Retention
              </h2>
              <p className="mt-2">
                Enquiry records are stored securely in a controlled database protected by input
                validation, rate limiting and restricted server access controls. Records are
                retained only for as long as necessary to administer mentorship enquiries or comply
                with applicable legal obligations.
              </p>
            </section>

            <section>
              <h2 className="font-serif text-lg font-bold text-[#071D3B]">
                4. Payment Information Notice
              </h2>
              <p className="mt-2">
                This website currently operates on an enquiry-first basis and does not collect or
                store credit card, debit card, UPI or net-banking credentials directly on the site.
              </p>
            </section>

            <section>
              <h2 className="font-serif text-lg font-bold text-[#071D3B]">
                5. Your Rights &amp; Updates
              </h2>
              <p className="mt-2">
                You may request correction or deletion of your enquiry records by contacting us
                through our official contact desk once published or by submitting a follow-up request
                on the Contact Us page.
              </p>
            </section>
          </div>
        </article>
      </div>
    </section>
  );
};
