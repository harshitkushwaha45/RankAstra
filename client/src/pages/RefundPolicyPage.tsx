import React from 'react';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

export const RefundPolicyPage: React.FC = () => {
  useDocumentTitle({
    title: 'Cancellation and Refund Policy',
    description:
      'Read RankAstra’s transparent Cancellation and Refund Policy covering no-lock-in monthly mentorship cancellation and six-month plan guidelines.',
    canonicalPath: '/cancellation-and-refund-policy',
  });

  return (
    <section className="py-12 sm:py-16">
      <div className="container-shell">
        <article className="mx-auto max-w-3xl rounded-[20px] border border-[#071D3B]/10 bg-white p-6 shadow-institutional sm:p-10">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#8F620B]">
            Legal &amp; Governance
          </p>
          <h1 className="fluid-h2 mt-2 font-serif font-bold text-[#071D3B]">
            Cancellation and Refund Policy
          </h1>

          <div className="mt-8 space-y-6 text-sm leading-relaxed text-[#172033]">
            <section>
              <h2 className="font-serif text-lg font-bold text-[#071D3B]">
                1. No Lock-In Monthly Cancellation
              </h2>
              <p className="mt-2">
                RankAstra monthly mentorship plans (Foundation at ₹999 / Month and Edge at ₹2,499 /
                Month) are designed without long-term lock-in contracts. Aspirants may choose not to
                renew for subsequent monthly cycles by notifying the mentorship desk prior to the
                next billing cycle.
              </p>
            </section>

            <section>
              <h2 className="font-serif text-lg font-bold text-[#071D3B]">
                2. Multi-Month Plans (Pinnacle)
              </h2>
              <p className="mt-2">
                RankAstra Pinnacle (₹14,999 / 6 Months) covers an integrated six-month mentorship
                engagement. Specific schedule adjustments or exceptional cancellation requests are
                reviewed individually according to completed sessions and evaluations.
              </p>
            </section>

            <section>
              <h2 className="font-serif text-lg font-bold text-[#071D3B]">
                3. Current Payment Status Notice
              </h2>
              <p className="mt-2">
                Direct automated payment processing is currently disabled on this website pending
                final payment gateway and merchant settlement activation. No funds are charged
                automatically upon submitting a mentorship enquiry form.
              </p>
            </section>
          </div>
        </article>
      </div>
    </section>
  );
};
