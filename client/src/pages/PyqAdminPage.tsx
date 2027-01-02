import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  Ban,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  FileText,
  KeyRound,
  Lock,
  LogOut,
  MessageCircle,
  PenSquare,
  RefreshCw,
  ShieldCheck,
  Trash2,
  Users,
  XCircle,
} from 'lucide-react';
import { PYQ_ROUTES } from '@/data/catalogueConfig';
import { SITE_CONFIG } from '@/data/siteConfig';
import { ApiRequestError, pyqApi } from '@/services/api';
import {
  AdminArticleSummary,
  AdminEnquiriesOverview,
  ArticleCategory,
  PyqAdminOverview,
} from '@/types';
import { formatDisplayDate, formatInr } from '@/utils/formatters';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { RankAstraLogo } from '@/components/common/RankAstraLogo';

const ADMIN_ARTICLE_CATEGORIES = SITE_CONFIG.articleCategories.filter(
  (c): c is ArticleCategory => c !== 'All'
);

interface PyqAdminPageProps {
  defaultTab?: 'pyq' | 'articles' | 'mentorship';
}

export const PyqAdminPage: React.FC<PyqAdminPageProps> = ({ defaultTab = 'pyq' }) => {
  useDocumentTitle({
    title:
      defaultTab === 'articles'
        ? 'Editorial & Article Publishing Desk — RankAstra'
        : 'RankAstra Operator Console — PYQ, Mentorship & Articles',
    description:
      'Protected RankAstra operator console to verify PYQ & Mentorship payments and publish Current Affairs articles.',
    canonicalPath: defaultTab === 'articles' ? '/admin/articles' : PYQ_ROUTES.admin,
  });

  const [activeTab, setActiveTab] = useState<'pyq' | 'articles' | 'mentorship'>(defaultTab);
  const [authChecked, setAuthChecked] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [adminKey, setAdminKey] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loginLoading, setLoginLoading] = useState(false);

  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'approved' | 'rejected' | 'revoked'>('all');
  const [overview, setOverview] = useState<PyqAdminOverview | null>(null);
  const [loadingOverview, setLoadingOverview] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  // Article Desk state
  const [articlesList, setArticlesList] = useState<AdminArticleSummary[]>([]);
  const [loadingArticles, setLoadingArticles] = useState(false);
  const [articleError, setArticleError] = useState<string | null>(null);
  const [publishedArticleBanner, setPublishedArticleBanner] = useState<{
    title: string;
    slug: string;
  } | null>(null);
  const [publishingArticle, setPublishingArticle] = useState(false);
  const [deletingArticleId, setDeletingArticleId] = useState<string | null>(null);

  const [articleTitle, setArticleTitle] = useState('');
  const [articleCategory, setArticleCategory] = useState<ArticleCategory>('Editorial Analysis');
  const [articlePaper, setArticlePaper] = useState('GS Paper II — Polity & Governance');
  const [articleExcerpt, setArticleExcerpt] = useState('');
  const [articleBody, setArticleBody] = useState('');
  const [articleTakeaways, setArticleTakeaways] = useState('');
  const [articleTags, setArticleTags] = useState('');
  const [articleAuthor, setArticleAuthor] = useState(SITE_CONFIG.founder.name);
  const [articleDate, setArticleDate] = useState(() => new Date().toISOString().slice(0, 10));

  // Mentorship & Enquiries state
  const [enquiriesFilter, setEnquiriesFilter] = useState<'all' | 'direct-enrollment' | 'enquiry'>('all');
  const [enquiriesOverview, setEnquiriesOverview] = useState<AdminEnquiriesOverview | null>(null);
  const [loadingEnquiries, setLoadingEnquiries] = useState(false);
  const [enquiryError, setEnquiryError] = useState<string | null>(null);
  const [busyEnquiryId, setBusyEnquiryId] = useState<string | null>(null);

  useEffect(() => {
    setActiveTab(defaultTab);
  }, [defaultTab]);

  const [issuedResult, setIssuedResult] = useState<{
    registrationRef: string;
    fullName: string;
    mobile: string;
    accessCode: string;
    whatsappUrl?: string;
    whatsappMessage: string;
  } | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);

  const fetchOverview = useCallback(async (filter = statusFilter) => {
    setLoadingOverview(true);
    setActionError(null);
    try {
      const data = await pyqApi.adminOverview(filter);
      setOverview(data);
    } catch (err) {
      if (err instanceof ApiRequestError && err.status === 401) {
        setAuthenticated(false);
      } else if (err instanceof ApiRequestError) {
        setActionError(err.message);
      } else {
        setActionError('Unable to fetch registrations right now.');
      }
    } finally {
      setLoadingOverview(false);
    }
  }, [statusFilter]);

  const fetchArticles = useCallback(async () => {
    setLoadingArticles(true);
    setArticleError(null);
    try {
      const items = await pyqApi.adminListArticles();
      setArticlesList(items);
    } catch (err) {
      if (err instanceof ApiRequestError && err.status === 401) {
        setAuthenticated(false);
      } else {
        setArticleError(err instanceof ApiRequestError ? err.message : 'Unable to fetch articles.');
      }
    } finally {
      setLoadingArticles(false);
    }
  }, []);

  const fetchEnquiries = useCallback(async (typeFilter = enquiriesFilter) => {
    setLoadingEnquiries(true);
    setEnquiryError(null);
    try {
      const data = await pyqApi.adminListEnquiries(typeFilter);
      setEnquiriesOverview(data);
    } catch (err) {
      if (err instanceof ApiRequestError && err.status === 401) {
        setAuthenticated(false);
      } else {
        setEnquiryError(err instanceof ApiRequestError ? err.message : 'Unable to fetch enquiries.');
      }
    } finally {
      setLoadingEnquiries(false);
    }
  }, [enquiriesFilter]);

  useEffect(() => {
    let active = true;
    pyqApi
      .adminStatus()
      .then((res) => {
        if (!active) return;
        setAuthenticated(res.authenticated);
        if (res.authenticated) {
          void fetchOverview(statusFilter);
          void fetchArticles();
          void fetchEnquiries(enquiriesFilter);
        }
      })
      .catch(() => {
        if (active) setAuthenticated(false);
      })
      .finally(() => {
        if (active) setAuthChecked(true);
      });

    return () => {
      active = false;
    };
  }, [fetchOverview, fetchArticles, fetchEnquiries, statusFilter, enquiriesFilter]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginLoading(true);
    setLoginError(null);
    try {
      const res = await pyqApi.adminLogin(adminKey);
      if (res.authenticated) {
        setAuthenticated(true);
        setAdminKey('');
        await Promise.all([
          fetchOverview(statusFilter),
          fetchArticles(),
          fetchEnquiries(enquiriesFilter),
        ]);
      }
    } catch (err) {
      setLoginError(err instanceof ApiRequestError ? err.message : 'Invalid admin key.');
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLogout = async () => {
    await pyqApi.adminLogout();
    setAuthenticated(false);
    setOverview(null);
    setArticlesList([]);
    setEnquiriesOverview(null);
    setIssuedResult(null);
    setPublishedArticleBanner(null);
  };

  const handleEnquiryStatus = async (
    id: string,
    status: 'new' | 'reviewed' | 'contacted' | 'archived'
  ) => {
    setBusyEnquiryId(id);
    setEnquiryError(null);
    try {
      await pyqApi.adminUpdateEnquiryStatus(id, status);
      await fetchEnquiries(enquiriesFilter);
    } catch (err) {
      setEnquiryError(err instanceof ApiRequestError ? err.message : 'Unable to update status.');
    } finally {
      setBusyEnquiryId(null);
    }
  };

  const handlePublishArticle = async (e: React.FormEvent) => {
    e.preventDefault();
    setPublishingArticle(true);
    setArticleError(null);
    setPublishedArticleBanner(null);
    try {
      const created = await pyqApi.adminCreateArticle({
        title: articleTitle,
        category: articleCategory,
        examPaperRelevance: articlePaper,
        excerpt: articleExcerpt,
        body: articleBody,
        keyTakeawaysText: articleTakeaways,
        tagsText: articleTags,
        authorName: articleAuthor,
        publishedAt: articleDate,
      });
      setPublishedArticleBanner({ title: created.title, slug: created.slug });
      setArticleTitle('');
      setArticleExcerpt('');
      setArticleBody('');
      setArticleTakeaways('');
      setArticleTags('');
      await fetchArticles();
    } catch (err) {
      setArticleError(
        err instanceof ApiRequestError ? err.message : 'Unable to publish article.'
      );
    } finally {
      setPublishingArticle(false);
    }
  };

  const handleDeleteArticle = async (id: string) => {
    setDeletingArticleId(id);
    setArticleError(null);
    try {
      await pyqApi.adminDeleteArticle(id);
      await fetchArticles();
    } catch (err) {
      setArticleError(err instanceof ApiRequestError ? err.message : 'Unable to delete article.');
    } finally {
      setDeletingArticleId(null);
    }
  };

  const handleApprove = async (id: string) => {
    setBusyId(id);
    setActionError(null);
    try {
      const res = await pyqApi.adminApprove(id);
      setIssuedResult(res);
      await fetchOverview(statusFilter);
    } catch (err) {
      setActionError(err instanceof ApiRequestError ? err.message : 'Approval failed.');
    } finally {
      setBusyId(null);
    }
  };

  const handleReject = async (id: string) => {
    setBusyId(id);
    setActionError(null);
    try {
      await pyqApi.adminReject(id);
      await fetchOverview(statusFilter);
    } catch (err) {
      setActionError(err instanceof ApiRequestError ? err.message : 'Rejection failed.');
    } finally {
      setBusyId(null);
    }
  };

  const handleRevoke = async (id: string) => {
    setBusyId(id);
    setActionError(null);
    try {
      await pyqApi.adminRevoke(id);
      await fetchOverview(statusFilter);
    } catch (err) {
      setActionError(err instanceof ApiRequestError ? err.message : 'Revocation failed.');
    } finally {
      setBusyId(null);
    }
  };

  const copyIssuedCode = async () => {
    if (!issuedResult?.accessCode) return;
    try {
      await navigator.clipboard.writeText(issuedResult.accessCode);
      setCopiedCode(true);
      window.setTimeout(() => setCopiedCode(false), 2000);
    } catch {
      // Ignore clipboard failures
    }
  };

  if (!authChecked) {
    return (
      <section className="min-h-screen bg-[#FFFCF5] py-16">
        <div className="container-shell text-center text-sm text-[#596579]">
          Checking admin session...
        </div>
      </section>
    );
  }

  if (!authenticated) {
    return (
      <section className="min-h-screen bg-[#FFFCF5] py-14 sm:py-20">
        <div className="container-shell">
          <div className="mx-auto max-w-md rounded-[20px] border border-[#071D3B]/15 bg-white p-7 shadow-institutional">
            <div className="flex items-center justify-between border-b border-[#071D3B]/10 pb-4">
              <RankAstraLogo variant="light-bg" size="sm" />
              <Lock className="h-5 w-5 text-[#8F620B]" aria-hidden="true" />
            </div>

            <h1 className="mt-5 font-serif text-2xl font-bold text-[#071D3B]">
              RankAstra Operator &amp; Editorial Console
            </h1>
            <p className="mt-1 text-xs text-[#596579]">
              Protected portal to publish Current Affairs articles and verify PYQ registrations.
            </p>

            <form onSubmit={handleLogin} className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="pyq-admin-key"
                  className="mb-1 block text-xs font-semibold text-[#071D3B]"
                >
                  Admin Access Key
                </label>
                <input
                  id="pyq-admin-key"
                  type="password"
                  required
                  value={adminKey}
                  onChange={(e) => setAdminKey(e.target.value)}
                  placeholder="Enter PYQ_ADMIN_KEY"
                  className="min-h-[44px] w-full rounded-xl border border-[#071D3B]/20 bg-[#FFFCF5] px-3.5 text-sm text-[#172033] focus:border-[#071D3B] focus:outline-none focus:ring-2 focus:ring-[#C9972B]/40"
                />
              </div>

              {loginError && (
                <div
                  role="alert"
                  className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800"
                >
                  <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{loginError}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={loginLoading}
                className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-[#071D3B] px-5 py-2.5 text-sm font-semibold text-[#FFFCF5]"
              >
                <ShieldCheck className="h-4 w-4 text-[#C9972B]" aria-hidden="true" />
                <span>{loginLoading ? 'Signing In...' : 'Sign In to Admin Portal'}</span>
              </button>
            </form>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="min-h-screen bg-[#FFFCF5] py-8 sm:py-12">
      <div className="container-shell space-y-6">
        {/* Header Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-[20px] bg-[#071D3B] px-6 py-5 text-[#FFFCF5]">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#E3B752]">
              RankAstra Operator Console
            </p>
            <h1 className="font-serif text-2xl font-bold">
              {activeTab === 'articles'
                ? 'Current Affairs & Editorial Publishing Desk'
                : activeTab === 'mentorship'
                ? 'Mentorship Direct Payments & Enquiries'
                : 'PYQ Manual Payment Verification & Codes'}
            </h1>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                void fetchOverview(statusFilter);
                void fetchArticles();
                void fetchEnquiries(enquiriesFilter);
              }}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#FFFCF5]/25 px-3.5 py-2 text-xs font-semibold text-[#FFFCF5] hover:border-[#C9972B]"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Refresh</span>
            </button>
            <button
              type="button"
              onClick={() => void handleLogout()}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#C9972B] px-4 py-2 text-xs font-semibold text-[#071D3B]"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        {/* Workspace Mode Tabs */}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('pyq')}
            className={`inline-flex min-h-[42px] items-center gap-2 rounded-xl border px-4 py-2 text-xs font-semibold transition ${
              activeTab === 'pyq'
                ? 'border-[#071D3B] bg-[#071D3B] text-[#FFFCF5]'
                : 'border-[#071D3B]/15 bg-white text-[#071D3B] hover:border-[#C9972B]'
            }`}
          >
            <KeyRound className="h-4 w-4 text-[#C9972B]" aria-hidden="true" />
            <span>PYQ Registrations &amp; Codes</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('mentorship')}
            className={`inline-flex min-h-[42px] items-center gap-2 rounded-xl border px-4 py-2 text-xs font-semibold transition ${
              activeTab === 'mentorship'
                ? 'border-[#071D3B] bg-[#071D3B] text-[#FFFCF5]'
                : 'border-[#071D3B]/15 bg-white text-[#071D3B] hover:border-[#C9972B]'
            }`}
          >
            <Users className="h-4 w-4 text-[#C9972B]" aria-hidden="true" />
            <span>
              Mentorship &amp; Enquiries ({enquiriesOverview?.stats.paidCount ?? 0} Paid)
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('articles')}
            className={`inline-flex min-h-[42px] items-center gap-2 rounded-xl border px-4 py-2 text-xs font-semibold transition ${
              activeTab === 'articles'
                ? 'border-[#071D3B] bg-[#071D3B] text-[#FFFCF5]'
                : 'border-[#071D3B]/15 bg-white text-[#071D3B] hover:border-[#C9972B]'
            }`}
          >
            <PenSquare className="h-4 w-4 text-[#C9972B]" aria-hidden="true" />
            <span>Write &amp; Manage Articles ({articlesList.length})</span>
          </button>
        </div>

        {activeTab === 'mentorship' ? (
          <div className="space-y-6">
            {enquiriesOverview && (
              <div className="grid grid-cols-3 gap-3">
                <div className="rounded-2xl border border-[#071D3B]/10 bg-white p-4 shadow-sm">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#596579]">
                    Paid Mentorship (UTR)
                  </p>
                  <p className="mt-1 font-serif text-2xl font-bold text-[#071D3B]">
                    {enquiriesOverview.stats.paidCount}
                  </p>
                </div>
                <div className="rounded-2xl border border-[#071D3B]/10 bg-white p-4 shadow-sm">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#596579]">
                    General Enquiries
                  </p>
                  <p className="mt-1 font-serif text-2xl font-bold text-[#071D3B]">
                    {enquiriesOverview.stats.enquiryCount}
                  </p>
                </div>
                <div className="rounded-2xl border border-[#071D3B]/10 bg-white p-4 shadow-sm">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#596579]">
                    Total Records
                  </p>
                  <p className="mt-1 font-serif text-2xl font-bold text-[#071D3B]">
                    {enquiriesOverview.stats.totalCount}
                  </p>
                </div>
              </div>
            )}

            <div className="flex flex-wrap gap-2">
              {(
                [
                  { id: 'all', label: 'All Submissions' },
                  { id: 'direct-enrollment', label: 'Paid Enrollments (UTR)' },
                  { id: 'enquiry', label: 'Contact Enquiries' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setEnquiriesFilter(tab.id)}
                  className={`min-h-[38px] rounded-xl border px-3.5 py-1.5 text-xs font-semibold ${
                    enquiriesFilter === tab.id
                      ? 'border-[#071D3B] bg-[#071D3B] text-[#FFFCF5]'
                      : 'border-[#071D3B]/12 bg-white text-[#071D3B]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {enquiryError && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800">
                {enquiryError}
              </div>
            )}

            <div className="overflow-hidden rounded-[20px] border border-[#071D3B]/12 bg-white shadow-institutional">
              {loadingEnquiries && !enquiriesOverview ? (
                <div className="p-8 text-center text-sm text-[#596579]">
                  Loading mentorship enrollments...
                </div>
              ) : !enquiriesOverview || enquiriesOverview.enquiries.length === 0 ? (
                <div className="p-8 text-center text-sm text-[#596579]">
                  No mentorship enrollments or enquiries found for this filter.
                </div>
              ) : (
                <div className="divide-y divide-[#071D3B]/10">
                  {enquiriesOverview.enquiries.map((item) => {
                    const isPaid = item.submissionType === 'direct-enrollment';
                    const digits = item.mobile.replace(/\D/g, '');
                    const phoneWa =
                      digits.length === 10 ? `91${digits}` : digits.length >= 11 ? digits : '';
                    const waReplyText = encodeURIComponent(
                      `Hello ${item.fullName}, we have received your RankAstra Mentorship ${
                        isPaid
                          ? `enrollment payment (${formatInr(item.amountInr)}, UTR: ${item.transactionRef})`
                          : 'enquiry'
                      } for ${item.selectedPlanName} (Ref: ${isPaid ? 'MEN' : 'ENQ'}-${item.referenceId}). Please share your convenient slot for the diagnostic onboarding session.`
                    );
                    const isBusy = busyEnquiryId === item.id;

                    return (
                      <div
                        key={item.id}
                        className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-xs font-bold text-[#071D3B]">
                              {isPaid ? 'MEN' : 'ENQ'}-{item.referenceId}
                            </span>
                            <span
                              className={`rounded-md px-2 py-0.5 text-[11px] font-bold uppercase ${
                                isPaid
                                  ? 'bg-[#FDF8EC] text-[#8F620B] border border-[#C9972B]/40'
                                  : 'bg-[#F4F7FB] text-[#596579]'
                              }`}
                            >
                              {isPaid ? `Paid ${formatInr(item.amountInr)}` : 'Enquiry'}
                            </span>
                            <span
                              className={`rounded-md px-2 py-0.5 text-[11px] font-bold uppercase ${
                                item.status === 'contacted'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : item.status === 'reviewed'
                                  ? 'bg-blue-100 text-blue-800'
                                  : 'bg-amber-100 text-amber-800'
                              }`}
                            >
                              {item.status}
                            </span>
                          </div>

                          <p className="text-sm font-semibold text-[#172033]">
                            {item.fullName} &bull; <span className="font-normal">{item.mobile}</span>{' '}
                            &bull; <span className="font-normal text-[#596579]">{item.email}</span>
                          </p>

                          <p className="text-xs text-[#596579]">
                            Plan: <strong className="text-[#071D3B]">{item.selectedPlanName}</strong>
                            {item.transactionRef ? (
                              <>
                                {' '}
                                &bull; UTR:{' '}
                                <strong className="font-mono text-[#071D3B]">
                                  {item.transactionRef}
                                </strong>
                              </>
                            ) : null}
                            {' '}
                            &bull; {item.targetExam} ({item.targetAttemptYear}) ·{' '}
                            {item.preparationLevel} · {item.preferredLanguage}
                          </p>

                          {item.message && (
                            <p className="mt-1 text-xs italic text-[#596579]">
                              &ldquo;{item.message}&rdquo;
                            </p>
                          )}

                          <p className="text-[11px] text-[#596579]">
                            Submitted: {new Date(item.createdAt).toLocaleString()}
                          </p>
                        </div>

                        <div className="flex flex-wrap gap-2">
                          {phoneWa && (
                            <a
                              href={`https://wa.me/${phoneWa}?text=${waReplyText}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#071D3B] px-3.5 py-1.5 text-xs font-semibold text-[#FFFCF5]"
                            >
                              <MessageCircle className="h-3.5 w-3.5 text-[#C9972B]" aria-hidden="true" />
                              <span>WhatsApp Student</span>
                            </a>
                          )}

                          {item.status !== 'contacted' && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => void handleEnquiryStatus(item.id, 'contacted')}
                              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-emerald-300 bg-emerald-50 px-3.5 py-1.5 text-xs font-semibold text-emerald-800 disabled:opacity-50"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Mark Contacted</span>
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        ) : activeTab === 'articles' ? (
          <div className="space-y-6">
            {publishedArticleBanner && (
              <div className="flex flex-col gap-3 rounded-2xl border-2 border-[#C9972B] bg-white p-5 shadow-goldring sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-700">
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    <span>Article Published Live</span>
                  </p>
                  <p className="mt-1 text-sm font-semibold text-[#071D3B]">
                    {publishedArticleBanner.title}
                  </p>
                  <p className="mt-0.5 text-xs text-[#596579]">
                    Now visible in Recent Articles on Home and on Current Affairs.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Link
                    to={`/current-affairs/${publishedArticleBanner.slug}`}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#071D3B] px-4 py-2 text-xs font-semibold text-[#FFFCF5]"
                  >
                    <span>Open Article</span>
                    <ExternalLink className="h-3.5 w-3.5 text-[#C9972B]" aria-hidden="true" />
                  </Link>
                  <Link
                    to="/"
                    className="inline-flex min-h-[40px] items-center rounded-xl border border-[#071D3B]/20 bg-[#FFFCF5] px-4 py-2 text-xs font-semibold text-[#071D3B]"
                  >
                    View on Home
                  </Link>
                </div>
              </div>
            )}

            {articleError && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800">
                {articleError}
              </div>
            )}

            {/* Write Article Form */}
            <form
              onSubmit={handlePublishArticle}
              className="space-y-4 rounded-[20px] border border-[#071D3B]/12 bg-white p-6 shadow-institutional"
            >
              <div className="border-b border-[#071D3B]/10 pb-3">
                <h2 className="font-serif text-lg font-bold text-[#071D3B]">
                  Publish New Article
                </h2>
                <p className="mt-0.5 text-xs text-[#596579]">
                  Published articles appear automatically on the Home page (Recent Articles) and
                  Current Affairs.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label
                    htmlFor="art-title"
                    className="mb-1 block text-xs font-semibold text-[#071D3B]"
                  >
                    Article Title *
                  </label>
                  <input
                    id="art-title"
                    type="text"
                    required
                    minLength={5}
                    maxLength={180}
                    value={articleTitle}
                    onChange={(e) => setArticleTitle(e.target.value)}
                    placeholder="e.g., Parliamentary Accountability and Ordinance Making Powers in India"
                    className="min-h-[44px] w-full rounded-xl border border-[#071D3B]/15 bg-[#FFFCF5] px-3.5 text-sm text-[#172033] focus:border-[#071D3B] focus:outline-none focus:ring-2 focus:ring-[#C9972B]/35"
                  />
                </div>

                <div>
                  <label
                    htmlFor="art-category"
                    className="mb-1 block text-xs font-semibold text-[#071D3B]"
                  >
                    Category *
                  </label>
                  <select
                    id="art-category"
                    value={articleCategory}
                    onChange={(e) => setArticleCategory(e.target.value as ArticleCategory)}
                    className="min-h-[44px] w-full rounded-xl border border-[#071D3B]/15 bg-[#FFFCF5] px-3.5 text-sm text-[#172033] focus:border-[#071D3B] focus:outline-none focus:ring-2 focus:ring-[#C9972B]/35"
                  >
                    {ADMIN_ARTICLE_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="art-paper"
                    className="mb-1 block text-xs font-semibold text-[#071D3B]"
                  >
                    Exam / GS Paper Relevance *
                  </label>
                  <input
                    id="art-paper"
                    type="text"
                    required
                    value={articlePaper}
                    onChange={(e) => setArticlePaper(e.target.value)}
                    placeholder="e.g., GS Paper II — Polity & Governance"
                    className="min-h-[44px] w-full rounded-xl border border-[#071D3B]/15 bg-[#FFFCF5] px-3.5 text-sm text-[#172033] focus:border-[#071D3B] focus:outline-none focus:ring-2 focus:ring-[#C9972B]/35"
                  />
                </div>

                <div>
                  <label
                    htmlFor="art-author"
                    className="mb-1 block text-xs font-semibold text-[#071D3B]"
                  >
                    Author Name
                  </label>
                  <input
                    id="art-author"
                    type="text"
                    value={articleAuthor}
                    onChange={(e) => setArticleAuthor(e.target.value)}
                    className="min-h-[44px] w-full rounded-xl border border-[#071D3B]/15 bg-[#FFFCF5] px-3.5 text-sm text-[#172033] focus:border-[#071D3B] focus:outline-none focus:ring-2 focus:ring-[#C9972B]/35"
                  />
                </div>

                <div>
                  <label
                    htmlFor="art-date"
                    className="mb-1 block text-xs font-semibold text-[#071D3B]"
                  >
                    Publish Date
                  </label>
                  <input
                    id="art-date"
                    type="date"
                    value={articleDate}
                    onChange={(e) => setArticleDate(e.target.value)}
                    className="min-h-[44px] w-full rounded-xl border border-[#071D3B]/15 bg-[#FFFCF5] px-3.5 text-sm text-[#172033] focus:border-[#071D3B] focus:outline-none focus:ring-2 focus:ring-[#C9972B]/35"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="art-excerpt"
                    className="mb-1 block text-xs font-semibold text-[#071D3B]"
                  >
                    Short Summary (shown on Hero &amp; Article Cards) *
                  </label>
                  <textarea
                    id="art-excerpt"
                    required
                    minLength={10}
                    maxLength={400}
                    rows={2}
                    value={articleExcerpt}
                    onChange={(e) => setArticleExcerpt(e.target.value)}
                    placeholder="Concise 1–2 line summary for UPSC aspirants..."
                    className="w-full rounded-xl border border-[#071D3B]/15 bg-[#FFFCF5] p-3.5 text-sm text-[#172033] focus:border-[#071D3B] focus:outline-none focus:ring-2 focus:ring-[#C9972B]/35"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="art-body"
                    className="mb-1 block text-xs font-semibold text-[#071D3B]"
                  >
                    Full Article Content (separate paragraphs with a blank line) *
                  </label>
                  <textarea
                    id="art-body"
                    required
                    minLength={20}
                    rows={7}
                    value={articleBody}
                    onChange={(e) => setArticleBody(e.target.value)}
                    placeholder="Write your detailed analysis here. Leave an empty line between paragraphs..."
                    className="w-full rounded-xl border border-[#071D3B]/15 bg-[#FFFCF5] p-3.5 text-sm text-[#172033] focus:border-[#071D3B] focus:outline-none focus:ring-2 focus:ring-[#C9972B]/35"
                  />
                </div>

                <div>
                  <label
                    htmlFor="art-takeaways"
                    className="mb-1 block text-xs font-semibold text-[#071D3B]"
                  >
                    Key Takeaways (optional, one per line)
                  </label>
                  <textarea
                    id="art-takeaways"
                    rows={3}
                    value={articleTakeaways}
                    onChange={(e) => setArticleTakeaways(e.target.value)}
                    placeholder={"Prelims angle: ...\nMains angle: ..."}
                    className="w-full rounded-xl border border-[#071D3B]/15 bg-[#FFFCF5] p-3 text-sm text-[#172033] focus:border-[#071D3B] focus:outline-none focus:ring-2 focus:ring-[#C9972B]/35"
                  />
                </div>

                <div>
                  <label
                    htmlFor="art-tags"
                    className="mb-1 block text-xs font-semibold text-[#071D3B]"
                  >
                    Tags (optional, comma-separated)
                  </label>
                  <textarea
                    id="art-tags"
                    rows={3}
                    value={articleTags}
                    onChange={(e) => setArticleTags(e.target.value)}
                    placeholder="Polity, GS-II, Prelims, Constitutional Law"
                    className="w-full rounded-xl border border-[#071D3B]/15 bg-[#FFFCF5] p-3 text-sm text-[#172033] focus:border-[#071D3B] focus:outline-none focus:ring-2 focus:ring-[#C9972B]/35"
                  />
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  disabled={publishingArticle}
                  className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-[#071D3B] px-6 py-2.5 text-sm font-semibold text-[#FFFCF5] transition hover:bg-[#0D2950] disabled:opacity-50"
                >
                  <PenSquare className="h-4 w-4 text-[#C9972B]" aria-hidden="true" />
                  <span>{publishingArticle ? 'Publishing...' : 'Publish Article Live'}</span>
                </button>
              </div>
            </form>

            {/* Manage Existing Articles */}
            <div className="overflow-hidden rounded-[20px] border border-[#071D3B]/12 bg-white shadow-institutional">
              <div className="border-b border-[#071D3B]/10 bg-[#F4F7FB] px-6 py-4">
                <h3 className="font-serif text-base font-bold text-[#071D3B]">
                  Published &amp; Sample Articles ({articlesList.length})
                </h3>
              </div>

              {loadingArticles && articlesList.length === 0 ? (
                <div className="p-8 text-center text-sm text-[#596579]">Loading articles...</div>
              ) : articlesList.length === 0 ? (
                <div className="p-8 text-center text-sm text-[#596579]">
                  No articles published yet.
                </div>
              ) : (
                <div className="divide-y divide-[#071D3B]/10">
                  {articlesList.map((art) => (
                    <div
                      key={art._id}
                      className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <span className="rounded bg-[#FDF8EC] px-2 py-0.5 font-semibold text-[#8F620B]">
                            {art.category}
                          </span>
                          {art.isSample && (
                            <span className="rounded bg-[#F4F7FB] px-2 py-0.5 font-medium text-[#596579]">
                              Sample
                            </span>
                          )}
                          <span className="text-[#596579]">
                            {formatDisplayDate(art.publishedAt)} · {art.readingTimeMinutes} min read
                          </span>
                        </div>
                        <p className="font-serif text-base font-bold text-[#071D3B]">{art.title}</p>
                        <p className="text-xs text-[#596579]">
                          {art.examPaperRelevance} · By {art.authorName}
                        </p>
                      </div>

                      <div className="flex shrink-0 items-center gap-2">
                        <Link
                          to={`/current-affairs/${art.slug}`}
                          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#071D3B]/20 bg-[#FFFCF5] px-3.5 py-1.5 text-xs font-semibold text-[#071D3B]"
                        >
                          <FileText className="h-3.5 w-3.5 text-[#8F620B]" aria-hidden="true" />
                          <span>View</span>
                        </Link>
                        <button
                          type="button"
                          disabled={deletingArticleId === art._id}
                          onClick={() => void handleDeleteArticle(art._id)}
                          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>
                            {deletingArticleId === art._id ? 'Deleting...' : 'Delete'}
                          </span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : (
          <>
            {/* One-Time Access Code Banner */}
        {issuedResult && (
          <div className="rounded-2xl border-2 border-[#C9972B] bg-white p-5 shadow-goldring">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-700">
                  <KeyRound className="h-4 w-4" aria-hidden="true" />
                  <span>One-Time Access Code Issued (Not Recoverable Once Dismissed)</span>
                </p>
                <p className="mt-1 text-sm text-[#172033]">
                  Student: <strong>{issuedResult.fullName}</strong> ({issuedResult.mobile}) &bull;{' '}
                  Ref: <span className="font-mono">{issuedResult.registrationRef}</span>
                </p>
                <p className="mt-2 inline-block select-all rounded-xl border border-[#071D3B]/15 bg-[#FFFCF5] px-4 py-2 font-mono text-lg font-bold tracking-wider text-[#071D3B]">
                  {issuedResult.accessCode}
                </p>
              </div>

              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() => void copyIssuedCode()}
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#071D3B]/20 bg-[#F4F7FB] px-4 py-2 text-xs font-semibold text-[#071D3B]"
                >
                  {copiedCode ? (
                    <>
                      <Check className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                      <span>Copied Code</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4 text-[#8F620B]" aria-hidden="true" />
                      <span>Copy Code</span>
                    </>
                  )}
                </button>

                {issuedResult.whatsappUrl && (
                  <a
                    href={issuedResult.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[#071D3B] px-4 py-2 text-xs font-semibold text-[#FFFCF5]"
                  >
                    <MessageCircle className="h-4 w-4 text-[#C9972B]" aria-hidden="true" />
                    <span>Share via WhatsApp</span>
                  </a>
                )}

                <button
                  type="button"
                  onClick={() => setIssuedResult(null)}
                  className="inline-flex min-h-[42px] items-center rounded-xl px-3 py-2 text-xs font-semibold text-[#596579] hover:text-[#071D3B]"
                >
                  Dismiss
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Metrics */}
        {overview && (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
            {[
              { label: 'Pending', value: overview.stats.pending },
              { label: 'Approved', value: overview.stats.approved },
              { label: 'Rejected', value: overview.stats.rejected },
              { label: 'Revoked', value: overview.stats.revoked },
              { label: 'Active Sessions', value: overview.stats.activeSessions },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl border border-[#071D3B]/10 bg-white p-4 shadow-sm"
              >
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#596579]">
                  {stat.label}
                </p>
                <p className="mt-1 font-serif text-2xl font-bold text-[#071D3B]">{stat.value}</p>
              </div>
            ))}
          </div>
        )}

        {/* Filter Tabs */}
        <div className="flex flex-wrap gap-2">
          {(['all', 'pending', 'approved', 'rejected', 'revoked'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusFilter(tab)}
              className={`min-h-[38px] rounded-xl border px-3.5 py-1.5 text-xs font-semibold capitalize ${
                statusFilter === tab
                  ? 'border-[#071D3B] bg-[#071D3B] text-[#FFFCF5]'
                  : 'border-[#071D3B]/12 bg-white text-[#071D3B]'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {actionError && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800">
            {actionError}
          </div>
        )}

        {/* Registrations List */}
        <div className="rounded-[20px] border border-[#071D3B]/12 bg-white shadow-institutional overflow-hidden">
          {loadingOverview && !overview ? (
            <div className="p-8 text-center text-sm text-[#596579]">Loading registrations...</div>
          ) : !overview || overview.registrations.length === 0 ? (
            <div className="p-8 text-center text-sm text-[#596579]">
              No registration records match this filter.
            </div>
          ) : (
            <div className="divide-y divide-[#071D3B]/10">
              {overview.registrations.map((reg) => {
                const isBusy = busyId === reg.id;
                return (
                  <div
                    key={reg.id}
                    className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-bold text-[#071D3B]">
                          {reg.registrationRef}
                        </span>
                        <span
                          className={`rounded-md px-2 py-0.5 text-[11px] font-bold uppercase ${
                            reg.status === 'approved'
                              ? 'bg-emerald-100 text-emerald-800'
                              : reg.status === 'pending'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-rose-100 text-rose-800'
                          }`}
                        >
                          {reg.status}
                        </span>
                        {reg.codePrefix && (
                          <span className="rounded-md bg-[#F4F7FB] px-2 py-0.5 font-mono text-[11px] text-[#596579]">
                            {reg.codePrefix}
                          </span>
                        )}
                      </div>

                      <p className="text-sm font-semibold text-[#172033]">
                        {reg.fullName} &bull; <span className="font-normal">{reg.mobile}</span>
                        {reg.email ? (
                          <span className="font-normal text-[#596579]"> · {reg.email}</span>
                        ) : null}
                      </p>

                      <p className="text-xs text-[#596579]">
                        UTR / Ref: <strong className="font-mono text-[#071D3B]">{reg.transactionRef}</strong>{' '}
                        &bull; Lang: <strong>{reg.preferredLanguage === 'hi' ? 'हिन्दी' : 'English'}</strong>{' '}
                        &bull; Submitted: {new Date(reg.createdAt).toLocaleString()}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {reg.status === 'pending' && (
                        <>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => void handleApprove(reg.id)}
                            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#071D3B] px-3.5 py-1.5 text-xs font-semibold text-[#FFFCF5] disabled:opacity-50"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5 text-[#C9972B]" aria-hidden="true" />
                            <span>Approve &amp; Issue Code</span>
                          </button>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => void handleReject(reg.id)}
                            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-rose-300 bg-rose-50 px-3.5 py-1.5 text-xs font-semibold text-rose-700 disabled:opacity-50"
                          >
                            <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Reject</span>
                          </button>
                        </>
                      )}

                      {reg.status === 'approved' && (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleRevoke(reg.id)}
                          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-rose-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-50 disabled:opacity-50"
                        >
                          <Ban className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Revoke Access</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
          </>
        )}
      </div>
    </section>
  );
};
