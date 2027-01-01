import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  KeyRound,
  MessageCircle,
  QrCode,
  ShieldCheck,
  Smartphone,
  UserPlus,
} from 'lucide-react';
import {
  PYQ_PAYMENT_CONFIG,
  PYQ_PRODUCT_DETAILS,
  PYQ_ROUTES,
} from '@/data/catalogueConfig';
import { SITE_CONFIG } from '@/data/siteConfig';
import { ApiRequestError, pyqApi } from '@/services/api';
import { PyqLanguage, PyqRegistrationResponse } from '@/types';
import { buildWhatsappLink } from '@/utils/formatters';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { RankAstraLogo } from '@/components/common/RankAstraLogo';

export const PyqRegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();

  useDocumentTitle({
    title: 'Register or Sign In — UPSC PYQ Intelligence (₹99 Lifetime Access)',
    description:
      'Register for lifetime access to all 3,657 bilingual UPSC Prelims GS Paper I questions (1995–2026), or enter your RankAstra access code to start practising.',
    canonicalPath: PYQ_ROUTES.register,
  });

  // Returning student access code form
  const [accessCode, setAccessCode] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  // New student registration form
  const [fullName, setFullName] = useState('');
  const [mobile, setMobile] = useState('');
  const [preferredLanguage, setPreferredLanguage] = useState<PyqLanguage>('en');
  const [email, setEmail] = useState('');
  const [transactionRef, setTransactionRef] = useState('');
  const [consentAccepted, setConsentAccepted] = useState(false);
  const [regLoading, setRegLoading] = useState(false);
  const [regError, setRegError] = useState<string | null>(null);
  const [regSuccess, setRegSuccess] = useState<PyqRegistrationResponse | null>(null);

  // Payments status from backend overview
  const [paymentsEnabled, setPaymentsEnabled] = useState<boolean>(
    PYQ_PAYMENT_CONFIG.paymentsEnabled
  );
  const [copiedUpi, setCopiedUpi] = useState(false);

  // Preserve deep-linked question hash (e.g. #q1997-83) across auth
  const deepHash = location.hash && /^#q\d{4}-\d+$/i.test(location.hash) ? location.hash : '';

  useEffect(() => {
    let active = true;
    pyqApi
      .getSessionStatus()
      .then((status) => {
        if (active && status.active) {
          navigate(`${PYQ_ROUTES.fullPractice}${deepHash}`, { replace: true });
        }
      })
      .catch(() => {
        // Ignore unauthenticated check errors
      });

    pyqApi
      .getOverview()
      .then((ov) => {
        if (active) {
          setPaymentsEnabled(ov.paymentsEnabled);
        }
      })
      .catch(() => {
        // Keep config default
      });

    return () => {
      active = false;
    };
  }, [navigate, deepHash]);

  const handleCodeLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = accessCode.trim();
    if (cleaned.length < 6) {
      setLoginError('Please enter your RankAstra access code.');
      return;
    }

    setLoginLoading(true);
    setLoginError(null);

    try {
      const status = await pyqApi.login(cleaned);
      if (status.active) {
        navigate(`${PYQ_ROUTES.fullPractice}${deepHash}`, { replace: true });
      } else {
        setLoginError('Access code could not be verified.');
      }
    } catch (err) {
      if (err instanceof ApiRequestError) {
        setLoginError(err.message);
      } else {
        setLoginError('Unable to verify access code right now. Please try again.');
      }
    } finally {
      setLoginLoading(false);
    }
  };

  const handleRegistrationSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegError(null);

    if (!consentAccepted) {
      setRegError('Please accept the Terms and Conditions to submit registration.');
      return;
    }

    setRegLoading(true);
    try {
      const res = await pyqApi.register({
        fullName: fullName.trim(),
        mobile: mobile.trim(),
        preferredLanguage,
        email: email.trim() || undefined,
        transactionRef: transactionRef.trim(),
        consentAccepted: true,
      });
      setRegSuccess(res);
    } catch (err) {
      if (err instanceof ApiRequestError) {
        if (err.fieldErrors) {
          const firstField = Object.values(err.fieldErrors)[0];
          setRegError(firstField || err.message);
        } else {
          setRegError(err.message);
        }
      } else {
        setRegError('Registration submission failed. Please try again.');
      }
    } finally {
      setRegLoading(false);
    }
  };

  const whatsappSupportUrl =
    buildWhatsappLink(SITE_CONFIG.contact.whatsappNumber, { type: 'pyq-full-access' }) ||
    SITE_CONFIG.contact.whatsappBaseUrl;

  const isUpiConfigured =
    paymentsEnabled && Boolean(PYQ_PAYMENT_CONFIG.upiId) && Boolean(PYQ_PAYMENT_CONFIG.upiQrImageUrl);

  const upiDeepLink = isUpiConfigured
    ? `upi://pay?pa=${encodeURIComponent(PYQ_PAYMENT_CONFIG.upiId)}&pn=${encodeURIComponent(
        PYQ_PAYMENT_CONFIG.beneficiaryName
      )}&am=${PYQ_PAYMENT_CONFIG.priceInr}&cu=INR&tn=${encodeURIComponent(
        'RankAstra UPSC PYQ Intelligence'
      )}`
    : '';

  const handleCopyUpi = async () => {
    try {
      await navigator.clipboard.writeText(PYQ_PAYMENT_CONFIG.upiId);
      setCopiedUpi(true);
      window.setTimeout(() => setCopiedUpi(false), 2000);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <section className="min-h-screen bg-[#FFFCF5] py-10 sm:py-14">
      <div className="container-shell">
        <div className="mx-auto max-w-4xl">
          {/* Top Brand Header inside Centered Card Frame */}
          <div className="rounded-t-[20px] border border-b-0 border-[#C9972B]/35 bg-[#071D3B] px-6 py-6 text-[#FFFCF5] sm:px-8 sm:py-7">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <RankAstraLogo variant="dark-bg" size="sm" />
                <h1 className="mt-4 font-serif text-2xl font-bold text-[#FFFCF5] sm:text-3xl">
                  Register to Start Practising
                </h1>
                <p className="mt-1 text-xs leading-relaxed text-[#CBD5E1] sm:text-sm">
                  {PYQ_PRODUCT_DETAILS.title} &mdash; {PYQ_PRODUCT_DETAILS.coverage}
                </p>
              </div>

              <div className="shrink-0 rounded-2xl border border-[#C9972B]/50 bg-[#0D2950] px-5 py-3.5 text-left sm:text-right">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#E3B752]">
                  ₹99 One-Time Payment
                </p>
                <p className="mt-0.5 font-serif text-2xl font-bold text-[#FFFCF5]">
                  Lifetime Access
                </p>
                <p className="text-[11px] text-[#CBD5E1]">English &amp; हिन्दी · All 7 Subjects</p>
              </div>
            </div>

            {deepHash && (
              <div className="mt-4 rounded-xl border border-[#C9972B]/40 bg-[#0D2950]/90 px-4 py-2 text-xs text-[#E3B752]">
                Sign in with your verified access code to jump straight to question{' '}
                <strong className="font-mono">{deepHash.slice(1)}</strong>.
              </div>
            )}
          </div>

          {/* Main Centered Dual-Path Body */}
          <div className="grid gap-8 rounded-b-[20px] border border-[#071D3B]/15 bg-white p-6 shadow-institutional sm:p-8 lg:grid-cols-12">
            {/* Left (5 cols): Returning Student Access Code + UPI QR Area */}
            <div className="space-y-6 lg:col-span-5">
              {/* Returning Student Access Code */}
              <div className="rounded-2xl border-2 border-[#C9972B] bg-[#FFFCF5] p-5 shadow-goldring">
                <div className="flex items-center gap-2.5 text-[#071D3B]">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#071D3B] text-[#E3B752]">
                    <KeyRound className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8F620B]">
                      Returning Students
                    </p>
                    <h2 className="font-serif text-lg font-bold text-[#071D3B]">
                      Enter Access Code
                    </h2>
                  </div>
                </div>

                <form onSubmit={handleCodeLogin} className="mt-4 space-y-3" noValidate>
                  <div>
                    <label
                      htmlFor="pyq-access-code"
                      className="mb-1 block text-xs font-semibold text-[#071D3B]"
                    >
                      Access Code
                    </label>
                    <input
                      id="pyq-access-code"
                      type="text"
                      value={accessCode}
                      onChange={(e) => setAccessCode(e.target.value)}
                      placeholder="e.g. RA-XXXX-XXXX"
                      autoComplete="off"
                      className="min-h-[44px] w-full rounded-xl border border-[#071D3B]/20 bg-white px-3.5 font-mono text-sm uppercase tracking-wider text-[#071D3B] placeholder-[#596579]/70 focus:border-[#071D3B] focus:outline-none focus:ring-2 focus:ring-[#C9972B]/40"
                    />
                  </div>

                  {loginError && (
                    <div
                      role="alert"
                      className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800"
                    >
                      <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{loginError}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={loginLoading}
                    className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-[#071D3B] px-5 py-2.5 text-sm font-semibold text-[#FFFCF5] transition hover:bg-[#0D2950] disabled:opacity-60"
                  >
                    <span>{loginLoading ? 'Verifying...' : 'Start Practising'}</span>
                    <ArrowRight className="h-4 w-4 text-[#C9972B]" aria-hidden="true" />
                  </button>
                </form>
              </div>

              {/* UPI Payment QR Code Area & UPI ID */}
              <div className="rounded-2xl border border-[#071D3B]/12 bg-[#F4F7FB] p-5">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#071D3B]">
                    UPI Payment Details
                  </p>
                  <span className="rounded-md border border-[#071D3B]/15 bg-white px-2 py-0.5 text-[11px] font-semibold text-[#596579]">
                    ₹99 One-Time
                  </span>
                </div>

                {isUpiConfigured ? (
                  <div className="mt-4 text-center">
                    <p className="text-xs font-semibold text-[#071D3B]">
                      Payee: {PYQ_PAYMENT_CONFIG.beneficiaryName}
                    </p>
                    <div className="mx-auto mt-2.5 inline-block rounded-2xl border border-[#071D3B]/15 bg-white p-3 shadow-sm">
                      <picture>
                        {PYQ_PAYMENT_CONFIG.upiQrWebpUrl && (
                          <source srcSet={PYQ_PAYMENT_CONFIG.upiQrWebpUrl} type="image/webp" />
                        )}
                        <img
                          src={PYQ_PAYMENT_CONFIG.upiQrImageUrl}
                          alt={`UPI QR code for ${PYQ_PAYMENT_CONFIG.beneficiaryName} (${PYQ_PAYMENT_CONFIG.upiId})`}
                          width={200}
                          height={200}
                          className="h-44 w-44 rounded-lg object-contain sm:h-48 sm:w-48"
                        />
                      </picture>
                    </div>

                    <p className="mt-2 text-[11px] font-medium text-[#596579]">
                      Scan to pay ₹{PYQ_PAYMENT_CONFIG.priceInr} with any UPI app
                    </p>

                    <div className="mt-3 flex items-center justify-between gap-2 rounded-xl border border-[#071D3B]/15 bg-white px-3 py-2">
                      <div className="min-w-0 text-left">
                        <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#596579]">
                          UPI ID
                        </span>
                        <span className="block truncate font-mono text-xs font-semibold text-[#071D3B] select-all">
                          {PYQ_PAYMENT_CONFIG.upiId}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => void handleCopyUpi()}
                        className="inline-flex min-h-[34px] shrink-0 items-center gap-1 rounded-lg border border-[#071D3B]/15 bg-[#F4F7FB] px-2.5 py-1 text-[11px] font-semibold text-[#071D3B] hover:border-[#C9972B]"
                      >
                        {copiedUpi ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5 text-[#8F620B]" aria-hidden="true" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                    </div>

                    {upiDeepLink && (
                      <a
                        href={upiDeepLink}
                        className="mt-3 inline-flex min-h-[40px] w-full items-center justify-center gap-2 rounded-xl border border-[#071D3B]/20 bg-white px-3.5 py-2 text-xs font-semibold text-[#071D3B] transition hover:border-[#C9972B] hover:bg-[#FDF8EC]"
                      >
                        <Smartphone className="h-3.5 w-3.5 text-[#8F620B]" aria-hidden="true" />
                        <span>Open in UPI App &middot; ₹{PYQ_PAYMENT_CONFIG.priceInr}</span>
                      </a>
                    )}
                  </div>
                ) : (
                  <div className="mt-4 rounded-xl border border-dashed border-[#071D3B]/25 bg-white p-4 text-center">
                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#F4F7FB] text-[#596579]">
                      <QrCode className="h-8 w-8" aria-hidden="true" />
                    </div>
                    <p className="mt-3 text-xs font-bold text-[#071D3B]">
                      UPI QR &amp; ID Pending Official Setup
                    </p>
                    <p className="mt-1 text-[11px] leading-relaxed text-[#596579]">
                      Online payment collection is paused until the verified business UPI QR code
                      and UPI ID are configured. Please contact our desk on WhatsApp before sending
                      any fee.
                    </p>
                    <div className="mt-3 rounded-lg border border-[#071D3B]/10 bg-[#FFFCF5] px-3 py-1.5 text-[11px] font-medium text-[#596579]">
                      UPI ID: <span className="italic">Not yet published</span>
                    </div>
                    <a
                      href={whatsappSupportUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-3 inline-flex min-h-[40px] w-full items-center justify-center gap-2 rounded-xl border border-[#071D3B]/20 bg-[#FFFCF5] px-3.5 py-2 text-xs font-semibold text-[#071D3B] hover:border-[#C9972B]"
                    >
                      <MessageCircle className="h-3.5 w-3.5 text-[#8F620B]" aria-hidden="true" />
                      <span>Confirm Payment Details on WhatsApp</span>
                    </a>
                  </div>
                )}

                <div className="mt-4 flex items-center justify-between text-xs text-[#596579]">
                  <span>Want to try before registering?</span>
                  <Link
                    to={PYQ_ROUTES.freeSample}
                    className="font-semibold text-[#8F620B] hover:underline"
                  >
                    Try 300 Free →
                  </Link>
                </div>
              </div>
            </div>

            {/* Right (7 cols): New Student Manual Verification Registration Form */}
            <div className="lg:col-span-7">
              <div className="flex items-center gap-2.5 border-b border-[#071D3B]/10 pb-4">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FDF8EC] text-[#8F620B]">
                  <UserPlus className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8F620B]">
                    New Registration · Manual Verification
                  </p>
                  <h2 className="font-serif text-xl font-bold text-[#071D3B]">
                    Submit Registration Details
                  </h2>
                </div>
              </div>

              {regSuccess ? (
                <div className="mt-5 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-6 text-sm text-[#172033]">
                  <div className="flex items-center gap-2.5 text-emerald-800">
                    <CheckCircle2 className="h-6 w-6 shrink-0" aria-hidden="true" />
                    <h3 className="font-serif text-lg font-bold">
                      Registration Request Recorded
                    </h3>
                  </div>
                  <p className="mt-2.5 leading-relaxed">
                    Reference ID:{' '}
                    <strong className="font-mono text-[#071D3B]">
                      {regSuccess.registrationRef}
                    </strong>
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-[#596579]">
                    Once the RankAstra administrator verifies your transaction reference / UTR, an
                    individual access code will be generated and shared with your mobile number on
                    WhatsApp. Enter that code in the box on the left to unlock all 3,657 questions.
                  </p>

                  <div className="mt-5 flex flex-wrap gap-3">
                    <a
                      href={whatsappSupportUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#071D3B] px-4 py-2 text-xs font-semibold text-[#FFFCF5]"
                    >
                      <MessageCircle className="h-4 w-4 text-[#C9972B]" aria-hidden="true" />
                      <span>Message RankAstra Desk</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => {
                        setRegSuccess(null);
                        setTransactionRef('');
                      }}
                      className="inline-flex min-h-[42px] items-center rounded-xl border border-[#071D3B]/20 bg-white px-4 py-2 text-xs font-semibold text-[#071D3B]"
                    >
                      Submit Another Request
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleRegistrationSubmit} className="mt-5 space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="reg-fullname"
                        className="mb-1 block text-xs font-semibold text-[#071D3B]"
                      >
                        Full Name <span className="text-rose-600">*</span>
                      </label>
                      <input
                        id="reg-fullname"
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Your full name"
                        className="min-h-[44px] w-full rounded-xl border border-[#071D3B]/15 bg-[#FFFCF5] px-3.5 text-sm text-[#172033] focus:border-[#071D3B] focus:outline-none focus:ring-2 focus:ring-[#C9972B]/35"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="reg-mobile"
                        className="mb-1 block text-xs font-semibold text-[#071D3B]"
                      >
                        Mobile Number (WhatsApp) <span className="text-rose-600">*</span>
                      </label>
                      <input
                        id="reg-mobile"
                        type="tel"
                        required
                        value={mobile}
                        onChange={(e) => setMobile(e.target.value)}
                        placeholder="e.g. 9876543210"
                        className="min-h-[44px] w-full rounded-xl border border-[#071D3B]/15 bg-[#FFFCF5] px-3.5 text-sm text-[#172033] focus:border-[#071D3B] focus:outline-none focus:ring-2 focus:ring-[#C9972B]/35"
                      />
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="reg-language"
                        className="mb-1 block text-xs font-semibold text-[#071D3B]"
                      >
                        Preferred Language <span className="text-rose-600">*</span>
                      </label>
                      <select
                        id="reg-language"
                        value={preferredLanguage}
                        onChange={(e) => setPreferredLanguage(e.target.value as PyqLanguage)}
                        className="min-h-[44px] w-full rounded-xl border border-[#071D3B]/15 bg-[#FFFCF5] px-3.5 text-sm text-[#172033] focus:border-[#071D3B] focus:outline-none focus:ring-2 focus:ring-[#C9972B]/35"
                      >
                        <option value="en">English</option>
                        <option value="hi">हिन्दी (Hindi)</option>
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="reg-email"
                        className="mb-1 block text-xs font-semibold text-[#071D3B]"
                      >
                        Email Address <span className="text-[#596579]">(optional)</span>
                      </label>
                      <input
                        id="reg-email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="name@example.com"
                        className="min-h-[44px] w-full rounded-xl border border-[#071D3B]/15 bg-[#FFFCF5] px-3.5 text-sm text-[#172033] focus:border-[#071D3B] focus:outline-none focus:ring-2 focus:ring-[#C9972B]/35"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="reg-utr"
                      className="mb-1 block text-xs font-semibold text-[#071D3B]"
                    >
                      Transaction Reference / UTR <span className="text-rose-600">*</span>
                    </label>
                    <input
                      id="reg-utr"
                      type="text"
                      required
                      value={transactionRef}
                      onChange={(e) => setTransactionRef(e.target.value)}
                      placeholder="12-digit UTR or desk confirmation reference"
                      className="min-h-[44px] w-full rounded-xl border border-[#071D3B]/15 bg-[#FFFCF5] px-3.5 font-mono text-sm text-[#172033] focus:border-[#071D3B] focus:outline-none focus:ring-2 focus:ring-[#C9972B]/35"
                    />
                    <p className="mt-1 text-[11px] text-[#596579]">
                      Each transaction reference is verified once against duplicate submissions
                      before an individual access code is issued.
                    </p>
                  </div>

                  <div className="flex items-start gap-2.5 pt-1">
                    <input
                      id="reg-consent"
                      type="checkbox"
                      checked={consentAccepted}
                      onChange={(e) => setConsentAccepted(e.target.checked)}
                      className="mt-1 h-4 w-4 rounded border-[#071D3B]/30 text-[#071D3B] focus:ring-[#C9972B]"
                    />
                    <label htmlFor="reg-consent" className="text-xs leading-relaxed text-[#596579]">
                      I agree to the{' '}
                      <Link
                        to="/terms-and-conditions"
                        className="font-semibold text-[#071D3B] underline"
                      >
                        Terms and Conditions
                      </Link>{' '}
                      and{' '}
                      <Link
                        to="/cancellation-and-refund-policy"
                        className="font-semibold text-[#071D3B] underline"
                      >
                        Cancellation and Refund Policy
                      </Link>
                      , and consent to RankAstra issuing my personal access code via WhatsApp after
                      manual verification.
                    </label>
                  </div>

                  {regError && (
                    <div
                      role="alert"
                      className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800"
                    >
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{regError}</span>
                    </div>
                  )}

                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={regLoading}
                      className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#C9972B] px-6 py-3 text-sm font-semibold text-[#071D3B] shadow-sm transition hover:bg-[#D9AC4A] disabled:opacity-60"
                    >
                      <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                      <span>
                        {regLoading ? 'Submitting Registration...' : 'Submit Registration for Verification'}
                      </span>
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
