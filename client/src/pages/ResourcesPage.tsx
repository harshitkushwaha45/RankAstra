import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  Download,
  Eye,
  FileText,
  FolderOpen,
  Info,
  Search,
  X,
  CheckCircle2,
} from 'lucide-react';
import { SITE_CONFIG } from '@/data/siteConfig';
import { api } from '@/services/api';
import { StudyResourceData } from '@/types';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { useEnquiryModal } from '@/hooks/useEnquiryModal';
import { PageHeader } from '@/components/ui/PageHeader';

export const ResourcesPage: React.FC = () => {
  useDocumentTitle({
    title: 'Study Resources Library',
    description:
      'Access curated UPSC CSE and State PCS study resources including syllabus checklists, recommended booklists, NCERT preparation guides, answer writing worksheets, strategies and revision frameworks.',
    canonicalPath: '/resources',
  });

  const { openEnquiryModal } = useEnquiryModal();
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  const [resources, setResources] = useState<StudyResourceData[]>([]);
  const [categoryCounts, setCategoryCounts] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [previewItem, setPreviewItem] = useState<StudyResourceData | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
    }, 250);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);

    api
      .getResources({ category: selectedCategory, search: debouncedSearch })
      .then((res) => {
        if (!active) return;
        setResources(res.resources);
        setCategoryCounts(res.categoryCounts || {});
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Unable to load study resources.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [selectedCategory, debouncedSearch]);

  useEffect(() => {
    if (!previewItem) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPreviewItem(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [previewItem]);

  return (
    <>
      <PageHeader
        eyebrow="Booklist & Resource Library"
        breadcrumbLabel="Resources"
        title="Curated Preparation Resources & Study Frameworks"
        description="Explore syllabus checklists, NCERT sequences, booklists, answer writing templates, timetables and revision frameworks built for clarity over material overload."
      />

      <section className="py-12 sm:py-16">
        <div className="container-shell">
          <div className="mb-8 flex items-start gap-3 rounded-2xl border border-[#C9972B]/40 bg-[#FDF8EC] p-4 text-xs leading-relaxed text-[#172033] sm:text-sm">
            <Info className="mt-0.5 h-5 w-5 shrink-0 text-[#8F620B]" aria-hidden="true" />
            <p>
              <strong>Resource Library Status:</strong> Files marked{' '}
              <span className="font-semibold text-[#071D3B]">Development Sample</span> provide
              working preview and PDF download flows ready to be expanded with mentor-verified
              academic compilations.
            </p>
          </div>

          {/* Search & Category Tabs */}
          <div className="space-y-5 rounded-2xl border border-[#071D3B]/10 bg-white p-5 shadow-institutional">
            <div className="relative">
              <label htmlFor="resource-search" className="sr-only">
                Search study resources
              </label>
              <Search
                className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#596579]"
                aria-hidden="true"
              />
              <input
                id="resource-search"
                type="search"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search syllabus guides, NCERT roadmaps, timetables, answer writing sheets..."
                className="min-h-[46px] w-full rounded-xl border border-[#071D3B]/15 bg-[#FFFCF5] pl-11 pr-4 text-sm text-[#172033] placeholder-[#596579] focus:border-[#071D3B] focus:outline-none focus:ring-2 focus:ring-[#C9972B]/35"
              />
            </div>

            <div className="flex flex-wrap gap-2" role="group" aria-label="Filter resources by category">
              {SITE_CONFIG.resourceCategories.map((cat) => {
                const isActive = selectedCategory === cat;
                const count =
                  cat === 'All'
                    ? Object.values(categoryCounts).reduce((a, b) => a + b, 0)
                    : categoryCounts[cat] || 0;

                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    aria-pressed={isActive}
                    className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3.5 py-1.5 text-xs font-semibold transition ${
                      isActive
                        ? 'border-[#071D3B] bg-[#071D3B] text-[#FFFCF5]'
                        : 'border-[#071D3B]/12 bg-[#F4F7FB] text-[#071D3B] hover:border-[#C9972B]'
                    }`}
                  >
                    <span>{cat}</span>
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
          </div>

          {/* Error State */}
          {error && (
            <div className="mt-8 rounded-2xl border border-red-200 bg-red-50 p-6 text-center text-sm text-red-800">
              {error}
            </div>
          )}

          {/* Loading State */}
          {loading && (
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="h-60 animate-pulse rounded-2xl border border-[#071D3B]/10 bg-white p-6"
                />
              ))}
            </div>
          )}

          {/* Professional Empty State when category has no published items or search has no match */}
          {!loading && !error && resources.length === 0 && (
            <div className="mt-8 rounded-2xl border border-dashed border-[#071D3B]/25 bg-white p-10 text-center shadow-institutional">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F4F7FB] text-[#8F620B]">
                <FolderOpen className="h-7 w-7" aria-hidden="true" />
              </div>
              <h2 className="mt-4 font-serif text-xl font-bold text-[#071D3B]">
                {debouncedSearch
                  ? 'No Resources Match Your Search'
                  : `No Published Resources Yet in “${selectedCategory}”`}
              </h2>
              <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-[#596579]">
                {debouncedSearch
                  ? 'Try another keyword or clear your search filter to explore all curated study guides.'
                  : 'Curated files for this category are currently being compiled and verified for publication. Enrolled mentees receive direct source guidance during mentorship sessions.'}
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setSearchInput('');
                    setDebouncedSearch('');
                    setSelectedCategory('All');
                  }}
                  className="min-h-[44px] rounded-xl border border-[#071D3B]/20 bg-[#FFFCF5] px-5 py-2.5 text-sm font-semibold text-[#071D3B] transition hover:border-[#071D3B]"
                >
                  View All Categories
                </button>
                <button
                  type="button"
                  onClick={() => openEnquiryModal('foundation', 'resources-empty-state')}
                  className="min-h-[44px] rounded-xl bg-[#071D3B] px-5 py-2.5 text-sm font-semibold text-[#FFFCF5] transition hover:bg-[#0D2950]"
                >
                  Request Mentorship Guidance
                </button>
              </div>
            </div>
          )}

          {/* Resources Grid */}
          {!loading && !error && resources.length > 0 && (
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {resources.map((resource) => (
                <article
                  key={resource._id}
                  className="flex h-full flex-col rounded-2xl border border-[#071D3B]/10 bg-white p-6 shadow-institutional transition hover:border-[#C9972B]/60"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#F4F7FB] px-2.5 py-1 text-xs font-semibold text-[#071D3B]">
                      <BookOpen className="h-3.5 w-3.5 text-[#8F620B]" aria-hidden="true" />
                      {resource.category}
                    </span>
                    {resource.isSample && (
                      <span className="rounded-lg border border-[#C9972B]/40 bg-[#FDF8EC] px-2 py-0.5 text-[11px] font-semibold text-[#8F620B]">
                        Sample
                      </span>
                    )}
                  </div>

                  <h2 className="mt-4 font-serif text-lg font-bold leading-snug text-[#071D3B]">
                    {resource.title}
                  </h2>

                  <p className="mt-2.5 flex-1 text-sm leading-relaxed text-[#596579]">
                    {resource.description}
                  </p>

                  <div className="mt-4 space-y-1 border-t border-[#071D3B]/8 pt-3 text-xs text-[#596579]">
                    <p>
                      <strong className="text-[#071D3B]">Stage:</strong> {resource.examRelevance}
                    </p>
                    <p>
                      <strong className="text-[#071D3B]">Format:</strong> {resource.formatLabel}
                      {resource.fileSizeLabel ? ` • ${resource.fileSizeLabel}` : ''}
                    </p>
                  </div>

                  <div className="mt-5 flex flex-wrap gap-2.5">
                    <button
                      type="button"
                      onClick={() => setPreviewItem(resource)}
                      className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#071D3B]/20 bg-[#FFFCF5] px-3.5 py-2 text-xs font-semibold text-[#071D3B] transition hover:border-[#071D3B]"
                    >
                      <Eye className="h-4 w-4 text-[#8F620B]" aria-hidden="true" />
                      <span>Preview</span>
                    </button>

                    {resource.downloadUrl ? (
                      <a
                        href={resource.downloadUrl}
                        download
                        className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#071D3B] px-3.5 py-2 text-xs font-semibold text-[#FFFCF5] transition hover:bg-[#0D2950]"
                      >
                        <Download className="h-4 w-4 text-[#C9972B]" aria-hidden="true" />
                        <span>Download</span>
                      </a>
                    ) : (
                      <span className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-xl bg-[#F4F7FB] px-3.5 py-2 text-xs font-medium text-[#596579]">
                        Unavailable
                      </span>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Resource Preview Modal */}
      {previewItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#041328]/70 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="resource-preview-title"
          onClick={() => setPreviewItem(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-[20px] border border-[#C9972B]/35 bg-[#FFFCF5] p-6 shadow-elevated sm:p-7"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#071D3B]/10 pb-4">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#071D3B] px-2.5 py-1 text-xs font-semibold text-[#FFFCF5]">
                  <FileText className="h-3.5 w-3.5 text-[#C9972B]" aria-hidden="true" />
                  {previewItem.category}
                </span>
                <h2
                  id="resource-preview-title"
                  className="mt-2 font-serif text-xl font-bold text-[#071D3B]"
                >
                  {previewItem.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setPreviewItem(null)}
                aria-label="Close resource preview"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#071D3B]/15 bg-white text-[#071D3B]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-[#172033]">
              {previewItem.description}
            </p>

            {previewItem.previewHighlights.length > 0 && (
              <div className="mt-5 rounded-xl border border-[#071D3B]/10 bg-white p-4">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#8F620B]">
                  What This Guide Covers
                </p>
                <ul className="mt-3 space-y-2 text-sm text-[#172033]">
                  {previewItem.previewHighlights.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#8F620B]"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="mt-6 flex flex-wrap justify-end gap-3">
              <button
                type="button"
                onClick={() => setPreviewItem(null)}
                className="min-h-[44px] rounded-xl border border-[#071D3B]/20 bg-white px-4 py-2 text-sm font-semibold text-[#071D3B]"
              >
                Close Preview
              </button>
              {previewItem.downloadUrl && (
                <a
                  href={previewItem.downloadUrl}
                  download
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#071D3B] px-5 py-2.5 text-sm font-semibold text-[#FFFCF5] transition hover:bg-[#0D2950]"
                >
                  <Download className="h-4 w-4 text-[#C9972B]" aria-hidden="true" />
                  <span>Download PDF</span>
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
