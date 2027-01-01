import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  Ban,
  Check,
  CheckCircle2,
  Copy,
  KeyRound,
  Lock,
  LogOut,
  MessageCircle,
  RefreshCw,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { PYQ_ROUTES } from '@/data/catalogueConfig';
import { ApiRequestError, pyqApi } from '@/services/api';
import { PyqAdminOverview } from '@/types';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { RankAstraLogo } from '@/components/common/RankAstraLogo';

export const PyqAdminPage: React.FC = () => {
  useDocumentTitle({
    title: 'PYQ Verification Admin — RankAstra',
    description: 'Protected RankAstra operator console for PYQ payment verification and access codes.',
    canonicalPath: PYQ_ROUTES.admin,
  });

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

  useEffect(() => {
    let active = true;
    pyqApi
      .adminStatus()
      .then((res) => {
        if (!active) return;
        setAuthenticated(res.authenticated);
        if (res.authenticated) {
          void fetchOverview(statusFilter);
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
  }, [fetchOverview, statusFilter]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginLoading(true);
    setLoginError(null);
    try {
      const res = await pyqApi.adminLogin(adminKey);
      if (res.authenticated) {
        setAuthenticated(true);
        setAdminKey('');
        await fetchOverview(statusFilter);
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
    setIssuedResult(null);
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
              PYQ Verification Console
            </h1>
            <p className="mt-1 text-xs text-[#596579]">
              Protected operator portal to verify manual registrations and issue individual
              student access codes.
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
              PYQ Manual Payment Verification &amp; Codes
            </h1>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => void fetchOverview(statusFilter)}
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
      </div>
    </section>
  );
};
