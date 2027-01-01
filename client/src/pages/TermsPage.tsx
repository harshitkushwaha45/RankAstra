import React from 'react';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

export const TermsPage: React.FC = () => {
  useDocumentTitle({
    title: 'Terms and Conditions',
    description:
      'Review the Terms and Conditions governing use of RankAstra website resources, mentorship enquiries and educational guidance.',
    canonicalPath: '/terms-and-conditions',
  });

  return (
    <section className="py-12 sm:py-16">
      <div className="container-shell">
        <article className="mx-auto max-w-3xl rounded-[20px] border border-[#071D3B]/10 bg-white p-6 shadow-institutional sm:p-10">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#8F620B]">
            Legal &amp; Governance
          </p>
          <h1 className="fluid-h2 mt-2 font-serif font-bold text-[#071D3B]">
            Terms and Conditions
          </h1>

          <div className="mt-8 space-y-6 text-sm leading-relaxed text-[#172033]">
            <section>
              <h2 className="font-serif text-lg font-bold text-[#071D3B]">
                1. Educational Mentorship Scope
              </h2>
              <p className="mt-2">
                RankAstra provides structured academic mentorship, preparation roadmaps, answer
                writing reviews and guidance for UPSC CSE and State PCS aspirants. Mentorship
                provides structured academic support and does not constitute a guarantee of
                selection, rank or examination outcome, which depends on individual effort and
                official examination performance.
              </p>
            </section>

            <section>
              <h2 className="font-serif text-lg font-bold text-[#071D3B]">
                2. Platform Independence Disclosure
              </h2>
              <p className="mt-2">
                References to third-party educational platforms on this website reflect only prior
                teaching background of the founder and do not indicate any partnership, affiliation
                or official endorsement by those organisations. RankAstra is an independent
                mentorship platform and is not affiliated with UPSC or any State Public Service
                Commission.
              </p>
            </section>

            <section>
              <h2 className="font-serif text-lg font-bold text-[#071D3B]">
                3. Intellectual Property &amp; Study Material
              </h2>
              <p className="mt-2">
                Study guides, evaluation sheets, roadmaps and articles provided by RankAstra are
                intended strictly for personal examination preparation by enrolled mentees and website
                visitors. Commercial redistribution or unauthorised reproduction is prohibited.
              </p>
            </section>

            <section>
              <h2 className="font-serif text-lg font-bold text-[#071D3B]">
                4. Acceptable Website Usage
              </h2>
              <p className="mt-2">
                Users agree not to submit false enquiries, automated spam payloads or attempt to
                disrupt platform availability. RankAstra reserves the right to restrict automated
                abuse through rate limiting and validation controls.
              </p>
            </section>
          </div>
        </article>
      </div>
    </section>
  );
};
