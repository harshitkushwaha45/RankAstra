import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  ExternalLink,
  FolderOpen,
  MessageCircle,
  Search,
  ShoppingBag,
  Tag,
} from 'lucide-react';
import { STORE_CATEGORIES, STORE_PRODUCTS } from '@/data/catalogueConfig';
import { SITE_CONFIG } from '@/data/siteConfig';
import { StoreCategory, StoreProduct } from '@/types';
import { buildWhatsappLink, formatInr } from '@/utils/formatters';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { PageHeader } from '@/components/ui/PageHeader';
import { StoreProductCover } from '@/components/common/StoreProductCover';
import { PyqActions } from '@/components/common/PyqActions';

export const StorePage: React.FC = () => {
  useDocumentTitle({
    title: 'RankAstra Store — PYQ Practice, Books & Test Series',
    description:
      'Explore UPSC PYQ Intelligence (3,657 Prelims GS Paper I questions 1995–2026 in English and हिन्दी), books, e-books and test series at the RankAstra Store.',
    canonicalPath: '/store',
  });

  const [selectedCategory, setSelectedCategory] = useState<'All' | StoreCategory>('All');
  const [searchTerm, setSearchTerm] = useState('');

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { All: STORE_PRODUCTS.length };
    for (const cat of STORE_CATEGORIES) {
      if (cat !== 'All') {
        counts[cat] = STORE_PRODUCTS.filter((p) => p.category === cat).length;
      }
    }
    return counts;
  }, []);

  const filteredProducts = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return STORE_PRODUCTS.filter((item) => {
      if (selectedCategory !== 'All' && item.category !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.format.toLowerCase().includes(q) ||
        item.language.toLowerCase().includes(q)
      );
    });
  }, [selectedCategory, searchTerm]);

  const clearFilters = () => {
    setSelectedCategory('All');
    setSearchTerm('');
  };

  const renderEmptyState = () => {
    const isBooks = selectedCategory === 'Books';
    const isTests = selectedCategory === 'Test Series';

    const emptyWhatsappHref = isBooks
      ? buildWhatsappLink(SITE_CONFIG.contact.whatsappNumber, { type: 'books' })
      : isTests
      ? buildWhatsappLink(SITE_CONFIG.contact.whatsappNumber, { type: 'tests' })
      : buildWhatsappLink(SITE_CONFIG.contact.whatsappNumber, { type: 'general' });

    const ctaLabel = isBooks
      ? 'Ask about books'
      : isTests
      ? 'Ask about tests'
      : 'Enquire on WhatsApp';

    const heading = searchTerm.trim()
      ? 'No Matching Products Found'
      : isBooks
      ? 'No Books Published in the Store Yet'
      : isTests
      ? 'No Tests Published in the Store Yet'
      : 'No Products in This Category Yet';

    const description = searchTerm.trim()
      ? 'No published items matched your search query. Clear your filters to view available study editions and practice products.'
      : isBooks
      ? 'Printed books and e-books are added to the RankAstra Store only once editions and fulfilment terms are verified. Message our desk on WhatsApp for upcoming or recommended book queries.'
      : isTests
      ? 'Individual tests and test series are published here once verified schedules and evaluation details are confirmed. Message us on WhatsApp for current test availability.'
      : 'No products are currently published under this category.';

    return (
      <div
        data-protect-bottom-right="true"
        className="mt-8 rounded-2xl border border-dashed border-[#071D3B]/25 bg-white p-8 text-center shadow-institutional sm:p-10"
      >
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F4F7FB] text-[#8F620B]">
          <FolderOpen className="h-7 w-7" aria-hidden="true" />
        </div>
        <h2 className="mt-4 font-serif text-xl font-bold text-[#071D3B]">{heading}</h2>
        <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-[#596579]">{description}</p>

        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row sm:flex-wrap">
          {emptyWhatsappHref && (
            <a
              href={emptyWhatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#071D3B] px-5 py-2.5 text-sm font-semibold text-[#FFFCF5] transition hover:bg-[#0D2950]"
            >
              <MessageCircle className="h-4 w-4 text-[#C9972B]" aria-hidden="true" />
              <span>{ctaLabel}</span>
            </a>
          )}

          <button
            type="button"
            onClick={clearFilters}
            className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-[#071D3B]/20 bg-[#FFFCF5] px-5 py-2.5 text-sm font-semibold text-[#071D3B] transition hover:border-[#071D3B]"
          >
            View All Store Products
          </button>
        </div>
      </div>
    );
  };

  const renderProductCardActions = (item: StoreProduct) => {
    const productPageUrl = `${SITE_CONFIG.brand.siteUrl.replace(/\/+$/, '')}/store/${item.slug}`;

    if (item.isPyqFlagship) {
      return <PyqActions variant="on-light" compact />;
    }

    if (item.approvedPurchaseUrl) {
      return (
        <a
          href={item.approvedPurchaseUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#071D3B] px-4 py-2.5 text-sm font-semibold text-[#FFFCF5] transition hover:bg-[#0D2950]"
        >
          <span>Proceed to Approved Checkout</span>
          <ExternalLink className="h-4 w-4 text-[#C9972B]" aria-hidden="true" />
        </a>
      );
    }

    const whatsappHref =
      buildWhatsappLink(SITE_CONFIG.contact.whatsappNumber, {
        type: 'product',
        productTitle: item.title,
        pageUrl: productPageUrl,
      }) || SITE_CONFIG.contact.whatsappBaseUrl;

    return (
      <a
        href={whatsappHref}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#071D3B] px-4 py-2.5 text-sm font-semibold text-[#FFFCF5] transition hover:bg-[#0D2950]"
      >
        <MessageCircle className="h-4 w-4 text-[#C9972B]" aria-hidden="true" />
        <span>Enquire on WhatsApp</span>
      </a>
    );
  };

  return (
    <>
      <PageHeader
        eyebrow="RankAstra Store"
        breadcrumbLabel="Store"
        title="Books, Test Series & Practice Products"
        description="Official RankAstra practice banks, books and test products. Mentorship plans remain separately accessible under Pricing."
        aside={
          <Link
            to="/pricing"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#071D3B]/15 bg-white px-4 py-2 text-xs font-semibold text-[#071D3B] transition hover:border-[#C9972B]"
          >
            <BookOpen className="h-4 w-4 text-[#8F620B]" aria-hidden="true" />
            <span>Looking for 1-on-1 Mentorship?</span>
          </Link>
        }
      />

      <section className="py-10 sm:py-14">
        <div className="container-shell">
          {/* Search + Category Filter Controls */}
          <div className="space-y-4 rounded-2xl border border-[#071D3B]/10 bg-white p-4 shadow-institutional sm:p-5">
            <div className="relative">
              <label htmlFor="store-search" className="sr-only">
                Search store products
              </label>
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#596579]"
                aria-hidden="true"
              />
              <input
                id="store-search"
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search PYQ practice, books, e-books, test series..."
                className="min-h-[44px] w-full rounded-xl border border-[#071D3B]/15 bg-[#FFFCF5] pl-10 pr-4 text-sm text-[#172033] placeholder-[#596579] focus:border-[#071D3B] focus:outline-none focus:ring-2 focus:ring-[#C9972B]/35"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2" role="group" aria-label="Filter store category">
                {STORE_CATEGORIES.map((category) => {
                  const isActive = selectedCategory === category;
                  const count = categoryCounts[category] ?? 0;

                  return (
                    <button
                      key={category}
                      type="button"
                      onClick={() => setSelectedCategory(category)}
                      aria-pressed={isActive}
                      className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3.5 py-1.5 text-xs font-semibold transition ${
                        isActive
                          ? 'border-[#071D3B] bg-[#071D3B] text-[#FFFCF5]'
                          : 'border-[#071D3B]/12 bg-[#F4F7FB] text-[#071D3B] hover:border-[#C9972B]'
                      }`}
                    >
                      <span>{category}</span>
                      <span
                        className={`rounded-md px-1.5 py-0.5 text-[10px] ${
                          isActive ? 'bg-[#C9972B] text-[#071D3B]' : 'bg-white text-[#596579]'
                        }`}
                      >
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>

              {(selectedCategory !== 'All' || searchTerm.trim().length > 0) && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="min-h-[38px] text-xs font-semibold text-[#8F620B] hover:underline"
                >
                  Clear filters
                </button>
              )}
            </div>
          </div>

          {/* Product Grid or Category Empty State */}
          {filteredProducts.length === 0 ? (
            renderEmptyState()
          ) : (
            <div className="mt-8 space-y-6">
              {filteredProducts.map((item) => (
                <article
                  key={item.slug}
                  className="overflow-hidden rounded-[20px] border border-[#071D3B]/12 bg-white shadow-institutional"
                >
                  <div className="grid gap-6 p-4 sm:p-6 lg:grid-cols-12 lg:items-center lg:gap-8">
                    {/* Restrained Typographic Cover / Image */}
                    <div className="lg:col-span-4">
                      <Link
                        to={`/store/${item.slug}`}
                        className="block rounded-2xl focus-visible:outline-2"
                        aria-label={`View ${item.title} details`}
                      >
                        <StoreProductCover product={item} compact />
                      </Link>
                    </div>

                    {/* Compact Product Summary & Actions */}
                    <div className="min-w-0 lg:col-span-8">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="inline-flex items-center gap-1 rounded-lg bg-[#F4F7FB] px-2.5 py-1 text-xs font-semibold text-[#071D3B]">
                            <Tag className="h-3.5 w-3.5 text-[#8F620B]" aria-hidden="true" />
                            {item.category}
                          </span>
                          <span className="rounded-lg border border-[#C9972B]/40 bg-[#FDF8EC] px-2.5 py-1 text-xs font-semibold text-[#8F620B]">
                            {item.availability}
                          </span>
                        </div>

                        <div className="text-left sm:text-right">
                          <p className="font-serif text-2xl font-bold text-[#071D3B]">
                            {formatInr(item.priceInr)}
                          </p>
                          <p className="text-[11px] font-medium text-[#596579]">{item.priceLabel}</p>
                        </div>
                      </div>

                      <h2 className="mt-3 font-serif text-xl font-bold text-[#071D3B] sm:text-2xl">
                        <Link to={`/store/${item.slug}`} className="hover:text-[#8F620B]">
                          {item.title}
                        </Link>
                      </h2>

                      <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[#596579]">
                        {item.description}
                      </p>

                      <div
                        data-protect-bottom-right="true"
                        className="mt-5 flex flex-col gap-3 border-t border-[#071D3B]/10 pt-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between"
                      >
                        <div className="flex-1">{renderProductCardActions(item)}</div>

                        <Link
                          to={`/store/${item.slug}`}
                          className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[#071D3B]/15 px-4 py-2 text-xs font-semibold text-[#071D3B] transition hover:border-[#C9972B] hover:text-[#8F620B]"
                        >
                          <ShoppingBag className="h-3.5 w-3.5 text-[#8F620B]" aria-hidden="true" />
                          <span>View Details</span>
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}

          {/* Quick WhatsApp Support Strip for Books & Tests */}
          <div
            data-protect-bottom-right="true"
            className="mt-10 grid gap-4 rounded-2xl border border-[#071D3B]/10 bg-[#F4F7FB] p-5 sm:grid-cols-2 sm:p-6"
          >
            <div>
              <h3 className="font-serif text-lg font-bold text-[#071D3B]">
                Looking for Printed Books or Upcoming Test Series?
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[#596579]">
                Additional books, e-books and test schedules are listed as soon as verified
                editions and access workflows are finalised.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 sm:justify-end">
              <a
                href={
                  buildWhatsappLink(SITE_CONFIG.contact.whatsappNumber, { type: 'books' }) ||
                  SITE_CONFIG.contact.whatsappBaseUrl
                }
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#071D3B]/20 bg-white px-4 py-2 text-xs font-semibold text-[#071D3B] transition hover:border-[#C9972B]"
              >
                <MessageCircle className="h-4 w-4 text-[#8F620B]" aria-hidden="true" />
                <span>Ask about books</span>
              </a>
              <a
                href={
                  buildWhatsappLink(SITE_CONFIG.contact.whatsappNumber, { type: 'tests' }) ||
                  SITE_CONFIG.contact.whatsappBaseUrl
                }
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#071D3B]/20 bg-white px-4 py-2 text-xs font-semibold text-[#071D3B] transition hover:border-[#C9972B]"
              >
                <MessageCircle className="h-4 w-4 text-[#8F620B]" aria-hidden="true" />
                <span>Ask about tests</span>
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
