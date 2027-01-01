import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, CheckCircle2, Clock, Download, Tag } from 'lucide-react';
import { api } from '@/services/api';
import { ArticleData } from '@/types';
import { formatDisplayDate } from '@/utils/formatters';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

export const ArticleDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const [article, setArticle] = useState<ArticleData | null>(null);
  const [related, setRelated] = useState<ArticleData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!slug) return;
    let active = true;
    setLoading(true);
    setError(null);

    api
      .getArticleBySlug(slug)
      .then((res) => {
        if (!active) return;
        setArticle(res.article);
        setRelated(res.relatedArticles);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Could not load this article.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [slug]);

  useDocumentTitle({
    title: article ? article.title : 'Current Affairs Article',
    description: article ? article.excerpt : 'RankAstra Current Affairs & Academic Brief.',
    canonicalPath: `/current-affairs/${slug || ''}`,
  });

  if (loading) {
    return (
      <div className="container-shell py-16">
        <div className="mx-auto max-w-3xl animate-pulse space-y-4">
          <div className="h-5 w-40 rounded bg-[#F4F7FB]" />
          <div className="h-10 w-5/6 rounded bg-[#F4F7FB]" />
          <div className="h-48 rounded-2xl bg-white" />
        </div>
      </div>
    );
  }

  if (error || !article) {
    return (
      <div className="container-shell py-16">
        <div className="mx-auto max-w-xl rounded-2xl border border-[#071D3B]/10 bg-white p-8 text-center shadow-institutional">
          <h1 className="font-serif text-2xl font-bold text-[#071D3B]">Article Unavailable</h1>
          <p className="mt-2 text-sm text-[#596579]">
            {error || 'The requested article could not be found.'}
          </p>
          <Link
            to="/current-affairs"
            className="mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#071D3B] px-5 py-2.5 text-sm font-semibold text-[#FFFCF5]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to Current Affairs
          </Link>
        </div>
      </div>
    );
  }

  return (
    <article className="py-12 sm:py-16">
      <div className="container-shell">
        <div className="mx-auto max-w-3xl">
          <Link
            to="/current-affairs"
            className="inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold text-[#071D3B] hover:text-[#8F620B]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to Current Affairs
          </Link>

          <div className="mt-5 flex flex-wrap items-center gap-2.5">
            <span className="rounded-lg bg-[#071D3B] px-3 py-1 text-xs font-semibold text-[#FFFCF5]">
              {article.category}
            </span>
            {article.isSample && (
              <span className="rounded-lg border border-[#C9972B]/50 bg-[#FDF8EC] px-3 py-1 text-xs font-semibold text-[#8F620B]">
                Development Sample Content
              </span>
            )}
          </div>

          <h1 className="fluid-h2 mt-4 font-serif font-bold text-[#071D3B]">{article.title}</h1>

          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 border-b border-[#071D3B]/10 pb-5 text-xs text-[#596579]">
            <span className="font-semibold text-[#071D3B]">{article.authorName}</span>
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-[#8F620B]" aria-hidden="true" />
              {formatDisplayDate(article.publishedAt)}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-[#8F620B]" aria-hidden="true" />
              {article.readingTimeMinutes} min read
            </span>
          </div>

          <div className="mt-5 rounded-xl border border-[#071D3B]/10 bg-[#F4F7FB] px-4 py-3 text-xs font-medium text-[#071D3B]">
            <strong>Syllabus Relevance:</strong> {article.examPaperRelevance}
          </div>

          <div className="mt-7 space-y-5 text-base leading-relaxed text-[#172033]">
            {article.content.map((paragraph, idx) => (
              <p key={idx}>{paragraph}</p>
            ))}
          </div>

          {article.keyTakeaways.length > 0 && (
            <div className="mt-8 rounded-2xl border border-[#C9972B]/35 bg-[#FDF8EC] p-6">
              <h2 className="font-serif text-lg font-bold text-[#071D3B]">
                Key Preparation Takeaways
              </h2>
              <ul className="mt-3 space-y-2.5 text-sm text-[#172033]">
                {article.keyTakeaways.map((point) => (
                  <li key={point} className="flex items-start gap-2.5">
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#8F620B]"
                      aria-hidden="true"
                    />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {article.pdfUrl && (
            <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#071D3B]/15 bg-white p-5 shadow-institutional">
              <div>
                <p className="font-serif text-base font-bold text-[#071D3B]">
                  Downloadable Study Brief (PDF)
                </p>
                <p className="mt-0.5 text-xs text-[#596579]">
                  Save a formatted copy of this brief for offline revision.
                </p>
              </div>
              <a
                href={article.pdfUrl}
                download
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#071D3B] px-5 py-2.5 text-sm font-semibold text-[#FFFCF5] transition hover:bg-[#0D2950]"
              >
                <Download className="h-4 w-4 text-[#C9972B]" aria-hidden="true" />
                <span>Download PDF</span>
              </a>
            </div>
          )}

          {article.tags.length > 0 && (
            <div className="mt-8 flex flex-wrap items-center gap-2">
              <Tag className="h-4 w-4 text-[#8F620B]" aria-hidden="true" />
              {article.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-lg border border-[#071D3B]/12 bg-white px-2.5 py-1 text-xs font-medium text-[#596579]"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}

          {/* Related Articles */}
          {related.length > 0 && (
            <section className="mt-14 border-t border-[#071D3B]/10 pt-10">
              <h2 className="font-serif text-2xl font-bold text-[#071D3B]">Related Briefs</h2>
              <div className="mt-5 grid gap-5 sm:grid-cols-3">
                {related.map((item) => (
                  <Link
                    key={item.slug}
                    to={`/current-affairs/${item.slug}`}
                    className="flex flex-col rounded-2xl border border-[#071D3B]/10 bg-white p-4 shadow-sm transition hover:border-[#C9972B]"
                  >
                    <span className="text-[11px] font-semibold text-[#8F620B]">
                      {item.category}
                    </span>
                    <h3 className="mt-1.5 font-serif text-sm font-bold leading-snug text-[#071D3B]">
                      {item.title}
                    </h3>
                    <span className="mt-auto pt-3 text-[11px] text-[#596579]">
                      {item.readingTimeMinutes} min read
                    </span>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </article>
  );
};
