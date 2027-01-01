import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Compass } from 'lucide-react';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

export const NotFoundPage: React.FC = () => {
  useDocumentTitle({
    title: 'Page Not Found (404)',
    description: 'The requested page on RankAstra could not be found.',
    canonicalPath: '/404',
  });

  return (
    <section className="py-20 sm:py-28">
      <div className="container-shell">
        <div className="mx-auto max-w-xl rounded-[20px] border border-[#071D3B]/12 bg-white p-8 text-center shadow-institutional sm:p-12">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#071D3B] text-[#C9972B]">
            <Compass className="h-8 w-8" aria-hidden="true" />
          </div>
          <p className="mt-5 text-xs font-semibold uppercase tracking-[0.2em] text-[#8F620B]">
            Error 404
          </p>
          <h1 className="mt-2 font-serif text-3xl font-bold text-[#071D3B]">Page Not Found</h1>
          <p className="mt-3 text-sm leading-relaxed text-[#596579]">
            The page you are looking for may have moved or does not exist. Return to the home page
            or explore our mentorship programs below.
          </p>

          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              to="/"
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#071D3B] px-5 py-2.5 text-sm font-semibold text-[#FFFCF5] transition hover:bg-[#0D2950]"
            >
              <ArrowLeft className="h-4 w-4 text-[#C9972B]" aria-hidden="true" />
              <span>Return Home</span>
            </Link>
            <Link
              to="/pricing"
              className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-[#071D3B]/20 bg-[#FFFCF5] px-5 py-2.5 text-sm font-semibold text-[#071D3B] transition hover:border-[#C9972B]"
            >
              Explore Pricing Plans
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};
