import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ArrowLeft } from 'lucide-react';
import { PYQ_ROUTES } from '@/data/catalogueConfig';
import { pyqApi } from '@/services/api';
import { PyqOverviewStats } from '@/types';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { PyqPracticeWorkspace } from '@/components/pyq/PyqPracticeWorkspace';

export const PyqFreePage: React.FC = () => {
  useDocumentTitle({
    title: 'Free Sample (300 Questions) — UPSC PYQ Intelligence | RankAstra',
    description:
      'Practise 300 free UPSC Prelims GS Paper I questions (50 per subject across six subjects) in English and हिन्दी with explanations and elimination techniques.',
    canonicalPath: PYQ_ROUTES.freeSample,
  });

  const [overview, setOverview] = useState<PyqOverviewStats | null>(null);
  const [checkedOverview, setCheckedOverview] = useState(false);

  useEffect(() => {
    let active = true;
    pyqApi
      .getOverview()
      .then((res) => {
        if (active) setOverview(res);
      })
      .catch(() => {
        // Let workspace surface explicit API status if offline
      })
      .finally(() => {
        if (active) setCheckedOverview(true);
      });

    return () => {
      active = false;
    };
  }, []);

  if (checkedOverview && overview && !overview.freeSampleAvailable) {
    return (
      <section className="min-h-screen bg-[#FFFCF5] py-16">
        <div className="container-shell">
          <div className="mx-auto max-w-xl rounded-[20px] border border-[#071D3B]/15 bg-white p-8 text-center shadow-institutional">
            <AlertCircle className="mx-auto h-9 w-9 text-[#8F620B]" aria-hidden="true" />
            <h1 className="mt-4 font-serif text-2xl font-bold text-[#071D3B]">
              Free Sample Temporarily Unavailable
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[#596579]">
              The curated free sample list is awaiting final publication approval in this
              environment. You can still register for complete verified access or explore PYQ
              overview details.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                to={PYQ_ROUTES.register}
                className="inline-flex min-h-[44px] items-center rounded-xl bg-[#C9972B] px-5 py-2.5 text-sm font-semibold text-[#071D3B]"
              >
                Register for Full Access — ₹99
              </Link>
              <Link
                to={PYQ_ROUTES.landing}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#071D3B]/20 bg-white px-5 py-2.5 text-sm font-semibold text-[#071D3B]"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>PYQ Overview</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return <PyqPracticeWorkspace tier="free" />;
};
