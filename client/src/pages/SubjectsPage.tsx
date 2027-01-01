import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, BookOpen, FileText, FolderOpen } from 'lucide-react';
import { SITE_CONFIG } from '@/data/siteConfig';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { PageHeader } from '@/components/ui/PageHeader';

export const SubjectsPage: React.FC = () => {
  const { slug } = useParams<{ slug?: string }>();
  const activeSubject = slug ? SITE_CONFIG.subjects.find((s) => s.slug === slug) : undefined;

  useDocumentTitle({
    title: activeSubject
      ? `${activeSubject.title} — Subjects`
      : slug
      ? 'Subject Not Found'
      : 'UPSC & State PCS Subjects',
    description: activeSubject
      ? `${activeSubject.title}: ${activeSubject.description}`
      : 'Subject-wise UPSC CSE and State PCS study sections covering Geography, History, Indian Polity, Environment, Economics, Past & Culture, International Relations, and Science & Technology.',
    canonicalPath: slug ? `/subjects/${slug}` : '/subjects',
  });

  if (slug && !activeSubject) {
    return (
      <section className="py-14">
        <div className="container-shell">
          <div className="mx-auto max-w-xl rounded-[20px] border border-[#071D3B]/12 bg-white p-8 text-center shadow-institutional">
            <h1 className="font-serif text-2xl font-bold text-[#071D3B]">Subject Not Found</h1>
            <p className="mt-2 text-sm text-[#596579]">
              Please choose one of the available UPSC &amp; State PCS subject sections.
            </p>
            <Link
              to="/subjects"
              className="mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#071D3B] px-5 py-2.5 text-sm font-semibold text-[#FFFCF5]"
            >
              <span>View All Subjects</span>
              <ArrowRight className="h-4 w-4 text-[#C9972B]" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <>
      <PageHeader
        eyebrow={activeSubject ? `Subjects · ${activeSubject.paperTag}` : 'Academic Curriculum'}
        breadcrumbLabel={activeSubject ? activeSubject.title : 'Subjects'}
        title={activeSubject ? activeSubject.title : 'UPSC & State PCS Subjects'}
        description={
          activeSubject
            ? activeSubject.description
            : 'Core UPSC Civil Services & State PCS subjects. Structured notes, summaries and reference collections are added progressively as curated.'
        }
      />

      <section className="py-10 sm:py-12">
        <div className="container-shell space-y-8">
          {/* Quick Subject Navigation Pills */}
          <div
            className="flex flex-wrap gap-2 rounded-2xl border border-[#071D3B]/10 bg-white p-4 shadow-sm"
            role="navigation"
            aria-label="Subject switcher"
          >
            <Link
              to="/subjects"
              className={`inline-flex min-h-[38px] items-center rounded-xl border px-3.5 py-1.5 text-xs font-semibold transition ${
                !activeSubject
                  ? 'border-[#071D3B] bg-[#071D3B] text-[#FFFCF5]'
                  : 'border-[#071D3B]/12 bg-[#FFFCF5] text-[#071D3B] hover:border-[#C9972B]'
              }`}
            >
              All Subjects
            </Link>
            {SITE_CONFIG.subjects.map((subject) => {
              const isSelected = activeSubject?.slug === subject.slug;
              return (
                <Link
                  key={subject.slug}
                  to={`/subjects/${subject.slug}`}
                  className={`inline-flex min-h-[38px] items-center rounded-xl border px-3.5 py-1.5 text-xs font-semibold transition ${
                    isSelected
                      ? 'border-[#071D3B] bg-[#071D3B] text-[#FFFCF5]'
                      : 'border-[#071D3B]/12 bg-[#FFFCF5] text-[#071D3B] hover:border-[#C9972B]'
                  }`}
                >
                  {subject.title}
                </Link>
              );
            })}
          </div>

          {!activeSubject ? (
            /* All Subjects Directory Grid */
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {SITE_CONFIG.subjects.map((subject, idx) => (
                <Link
                  key={subject.slug}
                  to={`/subjects/${subject.slug}`}
                  className="group flex flex-col justify-between rounded-[20px] border border-[#071D3B]/12 bg-white p-5 shadow-institutional transition hover:-translate-y-0.5 hover:border-[#C9972B]"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-lg bg-[#FDF8EC] px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#8F620B]">
                        {subject.paperTag}
                      </span>
                      <span className="font-mono text-xs font-semibold text-[#596579]">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                    </div>

                    <h2 className="mt-3.5 font-serif text-lg font-bold text-[#071D3B] transition group-hover:text-[#A87512]">
                      {subject.title}
                    </h2>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#596579]">
                      {subject.description}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-[#071D3B]/8 pt-3 text-xs font-semibold text-[#071D3B]">
                    <span>
                      {subject.materials.length > 0
                        ? `${subject.materials.length} Modules`
                        : 'Open Subject Desk'}
                    </span>
                    <ArrowRight
                      className="h-3.5 w-3.5 text-[#8F620B] transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </div>
                </Link>
              ))}
            </div>
          ) : activeSubject.materials.length > 0 ? (
            /* Configured Subject Materials */
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {activeSubject.materials.map((item) => (
                <article
                  key={item.title}
                  className="flex flex-col justify-between rounded-[20px] border border-[#071D3B]/12 bg-white p-6 shadow-institutional"
                >
                  <div>
                    <span className="rounded-lg bg-[#FDF8EC] px-2.5 py-1 text-[11px] font-semibold text-[#8F620B]">
                      {activeSubject.title}
                    </span>
                    <h2 className="mt-3 font-serif text-lg font-bold text-[#071D3B]">
                      {item.title}
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-[#596579]">{item.summary}</p>
                  </div>
                  {item.url && (
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-5 inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl bg-[#071D3B] px-4 py-2 text-xs font-semibold text-[#FFFCF5]"
                    >
                      <FileText className="h-3.5 w-3.5 text-[#C9972B]" aria-hidden="true" />
                      <span>Open Resource</span>
                    </a>
                  )}
                </article>
              ))}
            </div>
          ) : (
            /* Clean Institutional Empty State Until Content Is Collected & Added */
            <div className="rounded-[20px] border border-[#071D3B]/12 bg-white p-8 text-center shadow-institutional sm:p-10">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FDF8EC] text-[#8F620B]">
                <FolderOpen className="h-6 w-6" aria-hidden="true" />
              </div>

              <h2 className="mt-4 font-serif text-xl font-bold text-[#071D3B] sm:text-2xl">
                {activeSubject.title} Collection Desk
              </h2>
              <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-[#596579]">
                Curated study notes, topic compilations, and reference sheets for{' '}
                <strong className="text-[#071D3B]">{activeSubject.title}</strong> are being
                collected and organised. Verified notes will be published directly in this section.
              </p>

              <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row sm:flex-wrap">
                <Link
                  to="/pyq/free"
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#071D3B] px-5 py-2.5 text-sm font-semibold text-[#FFFCF5] transition hover:bg-[#0D2950]"
                >
                  <BookOpen className="h-4 w-4 text-[#C9972B]" aria-hidden="true" />
                  <span>Practise Prelims PYQs</span>
                </Link>

                <Link
                  to="/resources"
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#071D3B]/20 bg-[#FFFCF5] px-5 py-2.5 text-sm font-semibold text-[#071D3B] transition hover:border-[#C9972B]"
                >
                  <span>Browse Study Resources</span>
                  <ArrowRight className="h-4 w-4 text-[#8F620B]" aria-hidden="true" />
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
};
