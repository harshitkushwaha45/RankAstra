import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Calendar, Clock, FileText, PenSquare } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import { api } from '@/services/api';
import { ArticleData } from '@/types';
import { formatDisplayDate } from '@/utils/formatters';

export const HeroSection: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();
  const [recentArticles, setRecentArticles] = useState<ArticleData[]>([]);
  const [loadingArticles, setLoadingArticles] = useState(true);

  useEffect(() => {
    let active = true;
    api
      .getArticles({ limit: 4 })
      .then((res) => {
        if (active && Array.isArray(res?.articles)) {
          setRecentArticles(res.articles);
        }
      })
      .catch(() => {
        // Keep clean fallback card when backend is offline or unconfigured
      })
      .finally(() => {
        if (active) setLoadingArticles(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="relative overflow-hidden border-b border-[#071D3B]/10 bg-[#FFFCF5] py-10 sm:py-14 lg:py-16">
      <div className="container-shell">
        <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left Column: Core Mentorship Headline & Actions */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="min-w-0 text-center lg:col-span-7 lg:text-left"
          >
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8F620B] sm:text-xs">
              PERSONALISED UPSC &amp; STATE PCS MENTORSHIP
            </p>

            <h1 className="fluid-h1 mt-3.5 font-serif font-bold text-[#071D3B]">
              Your <span className="text-[#A87512]">Ambition</span>. Our{' '}
              <span className="text-[#A87512]">Mentorship</span>.
              <br />
              Your Path to <span className="text-[#A87512]">Success</span>.
            </h1>

            <p className="fluid-lead mx-auto mt-4 max-w-2xl text-[#596579] lg:mx-0">
              Personalised UPSC CSE and State PCS mentorship with structured roadmaps, answer
              writing feedback and direct one-to-one guidance.
            </p>

            <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row sm:flex-wrap sm:items-center lg:justify-start">
              <Link
                to="/mentorship"
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#071D3B] px-6 py-3 text-sm font-semibold text-[#FFFCF5] shadow-institutional transition hover:bg-[#0D2950]"
              >
                <span>Explore Mentorship Plans</span>
                <ArrowRight className="h-4 w-4 text-[#C9972B]" aria-hidden="true" />
              </Link>

              <a
                href="#meet-your-mentor"
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-[#071D3B]/20 bg-white px-6 py-3 text-sm font-semibold text-[#071D3B] transition hover:border-[#C9972B] hover:bg-[#FDF8EC]"
              >
                <span>Meet Your Mentor</span>
              </a>
            </div>
          </motion.div>

          {/* Right Column: Live Recent Articles Desk */}
          <motion.aside
            aria-label="Recent Articles"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}
            className="min-w-0 lg:col-span-5"
          >
            <div className="overflow-hidden rounded-[20px] border border-[#071D3B]/12 bg-white shadow-institutional">
              <div className="flex items-center justify-between gap-3 border-b border-[#071D3B]/10 bg-[#071D3B] px-5 py-4 text-[#FFFCF5]">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#E3B752]">
                    Current Affairs &amp; Editorials
                  </p>
                  <h2 className="mt-0.5 font-serif text-lg font-bold text-[#FFFCF5]">
                    Recent Articles
                  </h2>
                </div>

                <Link
                  to="/current-affairs"
                  className="inline-flex min-h-[36px] shrink-0 items-center gap-1 rounded-lg border border-[#C9972B]/40 bg-[#0D2950] px-3 py-1.5 text-xs font-semibold text-[#E3B752] transition hover:border-[#C9972B] hover:bg-[#C9972B] hover:text-[#071D3B]"
                >
                  <span>View All</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>

              <div className="divide-y divide-[#071D3B]/8">
                {loadingArticles ? (
                  <div className="space-y-3 p-5" aria-busy="true">
                    {[1, 2, 3].map((idx) => (
                      <div key={idx} className="animate-pulse space-y-2 py-1">
                        <div className="h-3 w-28 rounded bg-[#F4F7FB]" />
                        <div className="h-4 w-11/12 rounded bg-[#F4F7FB]" />
                      </div>
                    ))}
                  </div>
                ) : recentArticles.length === 0 ? (
                  <div className="p-6 text-center">
                    <FileText
                      className="mx-auto h-7 w-7 text-[#8F620B]/70"
                      aria-hidden="true"
                    />
                    <p className="mt-2.5 text-sm font-semibold text-[#071D3B]">
                      No Articles Published Yet
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[#596579]">
                      Recent editorial briefs and Current Affairs articles will appear here once
                      published.
                    </p>
                    <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                      <Link
                        to="/admin/articles"
                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#071D3B] px-4 py-2 text-xs font-semibold text-[#FFFCF5] transition hover:bg-[#0D2950]"
                      >
                        <PenSquare className="h-3.5 w-3.5 text-[#C9972B]" aria-hidden="true" />
                        <span>Add Article</span>
                      </Link>
                      <Link
                        to="/current-affairs"
                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#071D3B]/15 bg-[#FFFCF5] px-4 py-2 text-xs font-semibold text-[#071D3B] transition hover:border-[#C9972B]"
                      >
                        <span>Current Affairs</span>
                      </Link>
                    </div>
                  </div>
                ) : (
                  recentArticles.map((article) => (
                    <Link
                      key={article.slug}
                      to={`/current-affairs/${article.slug}`}
                      className="group block px-5 py-3.5 transition hover:bg-[#FFFCF5]"
                    >
                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] text-[#596579]">
                        <span className="rounded bg-[#FDF8EC] px-2 py-0.5 font-semibold text-[#8F620B]">
                          {article.category}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-3 w-3" aria-hidden="true" />
                          {formatDisplayDate(article.publishedAt)}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3 w-3" aria-hidden="true" />
                          {article.readingTimeMinutes} min
                        </span>
                      </div>

                      <div className="mt-1.5 flex items-start justify-between gap-2">
                        <h3 className="line-clamp-2 font-serif text-sm font-bold leading-snug text-[#071D3B] transition group-hover:text-[#A87512] sm:text-[15px]">
                          {article.title}
                        </h3>
                        <ArrowRight
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#8F620B] transition-transform group-hover:translate-x-0.5"
                          aria-hidden="true"
                        />
                      </div>

                      <p className="mt-1 line-clamp-1 text-xs text-[#596579]">{article.excerpt}</p>
                    </Link>
                  ))
                )}
              </div>

              <div className="flex items-center justify-between border-t border-[#071D3B]/10 bg-[#F4F7FB] px-5 py-3 text-xs">
                <Link
                  to="/current-affairs"
                  className="font-semibold text-[#071D3B] hover:text-[#A87512]"
                >
                  Browse all Current Affairs &rarr;
                </Link>
                <Link
                  to="/admin/articles"
                  className="inline-flex items-center gap-1 font-medium text-[#596579] hover:text-[#071D3B]"
                >
                  <PenSquare className="h-3.5 w-3.5 text-[#8F620B]" aria-hidden="true" />
                  <span>Write Article</span>
                </Link>
              </div>
            </div>
          </motion.aside>
        </div>
      </div>
    </section>
  );
};
