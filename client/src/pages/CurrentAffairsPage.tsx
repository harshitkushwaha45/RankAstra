import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  Clock,
  Download,
  FileText,
  Search,
  ChevronLeft,
  ChevronRight,
  Info,
  ArrowRight,
} from 'lucide-react';
import { SITE_CONFIG } from '@/data/siteConfig';
import { api } from '@/services/api';
import { ArticleData } from '@/types';
import { formatDisplayDate } from '@/utils/formatters';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { PageHeader } from '@/components/ui/PageHeader';

export const CurrentAffairsPage: React.FC = () => {
  useDocumentTitle({
    title: 'Current Affairs & Editorial Analysis',
    description:
      'Structured UPSC CSE and State PCS Current Affairs covering Daily, Weekly, Monthly, Prelims Focus, Mains Focus and Editorial Analysis modules.',
    canonicalPath: '/current-affairs',
  });

  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [page, setPage] = useState(1);

  const [articles, setArticles] = useState<ArticleData[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [categoryCounts, setCategoryCounts] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 280);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);

    api
      .getArticles({
        category: selectedCategory,
        search: debouncedSearch,
        page,
        limit: 4,
      })
      .then((data) => {
        if (!active) return;
        setArticles(data.articles);
        setTotalPages(data.pagination.totalPages);
        setTotalCount(data.pagination.total);
        setCategoryCounts(data.categoryCounts || {});
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Unable to load Current Affairs articles.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [selectedCategory, debouncedSearch, page]);

  const handleCategoryChange = (category: string) => {
    setSelectedCategory(category);
    setPage(1);
  };

  return (
    <>
      <PageHeader
        eyebrow="Current Affairs Desk"
        breadcrumbLabel="Current Affairs"
        title="Structured Current Affairs & Editorial Synthesis"
        description="Organised across Daily, Weekly, Monthly, Prelims Focus, Mains Focus and Editorial Analysis streams with direct syllabus linkage."
      />

      <section className="py-12 sm:py-16">
        <div className="container-shell">
          {/* Transparent Development Sample Notice */}
          <div className="mb-8 flex items-start gap-3 rounded-2xl border border-[#C9972B]/40 bg-[#FDF8EC] p-4 text-xs leading-relaxed text-[#172033] sm:text-sm">
            <Info className="mt-0.5 h-5 w-5 shrink-0 text-[#8F620B]" aria-hidden="true" />
            <p>
              <strong>Editorial Transparency Notice:</strong> Entries marked{' '}
              <span className="font-semibold text-[#071D3B]">Development Sample</span> demonstrate
              RankAstra&rsquo;s academic article layout, GS syllabus mapping and PDF brief structure
              without fabricating live news headlines.
            </p>
          </div>

          {/* Search & Category Controls */}
          <div className="space-y-5 rounded-2xl border border-[#071D3B]/10 bg-white p-5 shadow-institutional">
            <div className="relative">
              <label htmlFor="ca-search" className="sr-only">
                Search current affairs articles
              </label>
              <Search
                className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#596579]"
                aria-hidden="true"
              />
              <input
                id="ca-search"
                type="search"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search by topic, GS paper, or tag (e.g., GS-II, Economy, Prelims)..."
                className="min-h-[46px] w-full rounded-xl border border-[#071D3B]/15 bg-[#FFFCF5] pl-11 pr-4 text-sm text-[#172033] placeholder-[#596579] focus:border-[#071D3B] focus:outline-none focus:ring-2 focus:ring-[#C9972B]/35"
              />
            </div>

            <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by category">
              {SITE_CONFIG.articleCategories.map((cat) => {
                const isActive = selectedCategory === cat;
                const count =
                  cat === 'All'
                    ? Object.values(categoryCounts).reduce((a, b) => a + b, 0)
                    : categoryCounts[cat] || 0;

                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => handleCategoryChange(cat)}
                    aria-pressed={isActive}
                    className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3.5 py-1.5 text-xs font-semibold transition ${
                      isActive
                        ? 'border-[#071D3B] bg-[#071D3B] text-[#FFFCF5]'
                        : 'border-[#071D3B]/12 bg-[#F4F7FB] text-[#071D3B] hover:border-[#C9972B]'
                    }`}
                  >
                    <span>{cat}</span>
                    {count > 0 && (
                      <span
                        className={`rounded-md px-1.5 py-0.5 text-[10px] ${
                          isActive ? 'bg-[#C9972B] text-[#071D3B]' : 'bg-white text-[#596579]'
                        }`}
                      >
                        {count}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Results Info */}
          {!loading && !error && (
            <p className="mt-6 text-xs font-medium text-[#596579]">
              Showing {articles.length} of {totalCount} article{totalCount === 1 ? '' : 's'}
              {selectedCategory !== 'All' ? ` in ${selectedCategory}` : ''}
            </p>
          )}

          {/* Error State */}
          {error && (
            <div className="mt-8 rounded-2xl border border-red-200 bg-red-50 p-6 text-center text-sm text-red-800">
              <p className="font-semibold">{error}</p>
              <button
                type="button"
                onClick={() => setPage((p) => p)}
                className="mt-3 min-h-[44px] rounded-xl bg-[#071D3B] px-4 py-2 text-xs font-semibold text-white"
              >
                Retry Loading
              </button>
            </div>
          )}

          {/* Loading Skeletons */}
          {loading && (
            <div className="mt-8 grid gap-6 md:grid-cols-2">
              {[1, 2, 3, 4].map((n) => (
                <div
                  key={n}
                  className="h-64 animate-pulse rounded-2xl border border-[#071D3B]/8 bg-white p-6"
                >
                  <div className="h-4 w-32 rounded bg-[#F4F7FB]" />
                  <div className="mt-4 h-6 w-3/4 rounded bg-[#F4F7FB]" />
                  <div className="mt-3 h-4 w-full rounded bg-[#F4F7FB]" />
                  <div className="mt-2 h-4 w-5/6 rounded bg-[#F4F7FB]" />
                </div>
              ))}
            </div>
          )}

          {/* Empty State */}
          {!loading && !error && articles.length === 0 && (
            <div className="mt-8 rounded-2xl border border-[#071D3B]/10 bg-white p-10 text-center shadow-institutional">
              <FileText className="mx-auto h-10 w-10 text-[#8F620B]" aria-hidden="true" />
              <h2 className="mt-4 font-serif text-xl font-bold text-[#071D3B]">
                No Matching Articles Found
              </h2>
              <p className="mx-auto mt-2 max-w-md text-sm text-[#596579]">
                No current affairs modules matched your active search or category filter. Clear your
                filters to view all published modules.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchInput('');
                  setDebouncedSearch('');
                  setSelectedCategory('All');
                  setPage(1);
                }}
                className="mt-5 inline-flex min-h-[44px] items-center rounded-xl bg-[#071D3B] px-5 py-2.5 text-sm font-semibold text-[#FFFCF5]"
              >
                Reset Search &amp; Filters
              </button>
            </div>
          )}

          {/* Article Cards Grid */}
          {!loading && !error && articles.length > 0 && (
            <div className="mt-6 grid gap-6 md:grid-cols-2">
              {articles.map((article) => (
                <article
                  key={article._id}
                  className="flex h-full flex-col rounded-2xl border border-[#071D3B]/10 bg-white p-6 shadow-institutional transition hover:border-[#C9972B]/60"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-lg bg-[#F4F7FB] px-2.5 py-1 text-xs font-semibold text-[#071D3B]">
                      {article.category}
                    </span>
                    {article.isSample && (
                      <span className="rounded-lg border border-[#C9972B]/40 bg-[#FDF8EC] px-2.5 py-1 text-[11px] font-semibold text-[#8F620B]">
                        Development Sample
                      </span>
                    )}
                  </div>

                  <h2 className="mt-4 font-serif text-xl font-bold leading-snug text-[#071D3B]">
                    <Link
                      to={`/current-affairs/${article.slug}`}
                      className="hover:text-[#8F620B] focus-visible:outline-2"
                    >
                      {article.title}
                    </Link>
                  </h2>

                  <p className="mt-2.5 flex-1 text-sm leading-relaxed text-[#596579]">
                    {article.excerpt}
                  </p>

                  <p className="mt-3 text-xs font-medium text-[#071D3B]">
                    Relevance: <span className="text-[#596579]">{article.examPaperRelevance}</span>
                  </p>

                  <div className="mt-4 flex flex-wrap items-center gap-4 border-t border-[#071D3B]/8 pt-4 text-xs text-[#596579]">
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5 text-[#8F620B]" aria-hidden="true" />
                      {formatDisplayDate(article.publishedAt)}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5 text-[#8F620B]" aria-hidden="true" />
                      {article.readingTimeMinutes} min read
                    </span>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-3">
                    <Link
                      to={`/current-affairs/${article.slug}`}
                      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#071D3B] px-4 py-2 text-xs font-semibold text-[#FFFCF5] transition hover:bg-[#0D2950]"
                    >
                      <span>Read Full Brief</span>
                      <ArrowRight className="h-3.5 w-3.5 text-[#C9972B]" aria-hidden="true" />
                    </Link>

                    {article.pdfUrl && (
                      <a
                        href={article.pdfUrl}
                        download
                        className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#071D3B]/15 bg-[#FFFCF5] px-4 py-2 text-xs font-semibold text-[#071D3B] transition hover:border-[#C9972B]"
                      >
                        <Download className="h-3.5 w-3.5 text-[#8F620B]" aria-hidden="true" />
                        <span>Download PDF</span>
                      </a>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}

          {/* Pagination */}
          {!loading && !error && totalPages > 1 && (
            <nav
              aria-label="Current Affairs pagination"
              className="mt-10 flex items-center justify-center gap-2"
            >
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="inline-flex min-h-[44px] items-center gap-1 rounded-xl border border-[#071D3B]/15 bg-white px-3.5 py-2 text-xs font-semibold text-[#071D3B] disabled:opacity-45"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                Previous
              </button>

              {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
                <button
                  key={pageNum}
                  type="button"
                  onClick={() => setPage(pageNum)}
                  aria-current={page === pageNum ? 'page' : undefined}
                  className={`flex h-11 w-11 items-center justify-center rounded-xl text-xs font-bold transition ${
                    page === pageNum
                      ? 'bg-[#071D3B] text-[#FFFCF5]'
                      : 'border border-[#071D3B]/15 bg-white text-[#071D3B] hover:border-[#C9972B]'
                  }`}
                >
                  {pageNum}
                </button>
              ))}

              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="inline-flex min-h-[44px] items-center gap-1 rounded-xl border border-[#071D3B]/15 bg-white px-3.5 py-2 text-xs font-semibold text-[#071D3B] disabled:opacity-45"
              >
                Next
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </nav>
          )}
        </div>
      </section>
    </>
  );
};
