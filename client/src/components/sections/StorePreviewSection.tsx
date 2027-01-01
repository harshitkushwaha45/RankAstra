import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ShoppingBag } from 'lucide-react';
import { PYQ_ROUTES, STORE_CATEGORIES, STORE_PRODUCTS } from '@/data/catalogueConfig';
import { formatInr } from '@/utils/formatters';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { StoreProductCover } from '@/components/common/StoreProductCover';

export const StorePreviewSection: React.FC = () => {
  const featured = STORE_PRODUCTS[0];
  const visibleCategories = STORE_CATEGORIES.filter((c) => c !== 'All');

  return (
    <section className="border-b border-[#071D3B]/10 bg-[#FFFCF5] py-14 sm:py-16">
      <div className="container-shell">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading
            eyebrow="RankAstra Store"
            title="Curated Practice Editions & Resources"
            description="Authentic question banks, books and test series published only with verified terms."
            align="left"
          />

          <Link
            to="/store"
            className="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-xl border border-[#071D3B]/20 bg-white px-5 py-2.5 text-sm font-semibold text-[#071D3B] transition hover:border-[#C9972B] hover:bg-[#FDF8EC]"
          >
            <ShoppingBag className="h-4 w-4 text-[#8F620B]" aria-hidden="true" />
            <span>Open Store ({visibleCategories.join(' · ')})</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {featured && (
          <div className="mt-8 grid gap-6 rounded-[20px] border border-[#071D3B]/12 bg-white p-5 shadow-institutional sm:p-6 lg:grid-cols-12 lg:items-center lg:gap-8">
            <div className="lg:col-span-4">
              <Link to={`/store/${featured.slug}`} aria-label={`View ${featured.title}`}>
                <StoreProductCover product={featured} compact />
              </Link>
            </div>

            <div className="lg:col-span-8">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="rounded-lg bg-[#FDF8EC] px-2.5 py-1 text-xs font-semibold text-[#8F620B]">
                  {featured.category}
                </span>
                <p className="font-serif text-2xl font-bold text-[#071D3B]">
                  {formatInr(featured.priceInr)}{' '}
                  <span className="font-sans text-xs font-medium text-[#596579]">
                    once · lifetime
                  </span>
                </p>
              </div>

              <h3 className="mt-3 font-serif text-xl font-bold text-[#071D3B] sm:text-2xl">
                {featured.title}
              </h3>

              <p className="mt-2 line-clamp-2 max-w-2xl text-sm leading-relaxed text-[#596579]">
                {featured.description}
              </p>

              <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                <Link
                  to={PYQ_ROUTES.freeSample}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#C9972B] px-5 py-2.5 text-sm font-semibold text-[#071D3B] transition hover:bg-[#D9AC4A]"
                >
                  <span>Try 300 Free</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>

                <Link
                  to={PYQ_ROUTES.register}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#071D3B] px-5 py-2.5 text-sm font-semibold text-[#FFFCF5] transition hover:bg-[#0D2950]"
                >
                  Register · ₹99
                </Link>

                <Link
                  to={`/store/${featured.slug}`}
                  className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[#071D3B]/15 px-4 py-2.5 text-xs font-semibold text-[#071D3B] transition hover:border-[#C9972B] hover:text-[#8F620B]"
                >
                  <span>View Details</span>
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
