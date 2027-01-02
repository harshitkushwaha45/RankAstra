import React, { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { CheckCircle2, AlertCircle, Loader2, Send, ShieldCheck, Phone, Mail, MessageCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { api, ApiRequestError } from '@/services/api';
import { PLAN_MAP, SITE_CONFIG } from '@/data/siteConfig';
import { EnquiryResponseData, PlanSlug } from '@/types';
import { buildWhatsappLink } from '@/utils/formatters';

const enquiryFormSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, 'Please enter your full name (at least 2 characters).')
    .max(100, 'Full name cannot exceed 100 characters.'),
  email: z.string().trim().email('Please enter a valid email address.'),
  mobile: z
    .string()
    .trim()
    .refine((val) => {
      const digits = val.replace(/\D/g, '');
      return digits.length >= 10 && digits.length <= 13;
    }, 'Please enter a valid 10-digit mobile number.'),
  targetExam: z.string().trim().min(2, 'Please choose or enter your target examination.'),
  targetAttemptYear: z.enum(['2027', '2028', '2029', '2030', 'Undecided'], {
    errorMap: () => ({ message: 'Please choose your target attempt year.' }),
  }),
  preparationLevel: z.enum(
    ['Beginner', 'Prelims Stage', 'Mains Stage', 'Interview Stage', 'Working Professional', 'College Student'],
    { errorMap: () => ({ message: 'Please select your current preparation level.' }) }
  ),
  preferredLanguage: z.enum(['English', 'Hindi', 'Bilingual (Hindi & English)'], {
    errorMap: () => ({ message: 'Please select your preferred mentorship language.' }),
  }),
  selectedPlan: z.enum(['foundation', 'edge', 'pinnacle'], {
    errorMap: () => ({ message: 'Please select a mentorship plan.' }),
  }),
  transactionRef: z.string().trim().max(80).optional(),
  message: z.string().trim().max(1500, 'Message cannot exceed 1500 characters.').optional(),
  consentAccepted: z.literal(true, {
    errorMap: () => ({
      message: 'Please accept the consent checkbox so our team can respond to your enquiry.',
    }),
  }),
  website: z.string().optional(),
});

type EnquiryFormValues = z.infer<typeof enquiryFormSchema>;

interface EnquiryFormProps {
  initialPlan?: PlanSlug;
  sourcePage?: string;
  compact?: boolean;
  mode?: 'enquiry' | 'direct-enrollment';
  onPlanChange?: (plan: PlanSlug) => void;
  onSuccess?: (result: EnquiryResponseData) => void;
}

export const EnquiryForm: React.FC<EnquiryFormProps> = ({
  initialPlan = 'edge',
  sourcePage = 'contact',
  compact = false,
  mode = 'enquiry',
  onPlanChange,
  onSuccess,
}) => {
  const formLoadedAtRef = useRef<number>(Date.now());
  const [serverError, setServerError] = useState<string | null>(null);
  const [submittedData, setSubmittedData] = useState<EnquiryResponseData | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    setError,
    reset,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<EnquiryFormValues>({
    resolver: zodResolver(enquiryFormSchema),
    defaultValues: {
      fullName: '',
      email: '',
      mobile: '',
      targetExam: 'UPSC Civil Services (CSE)',
      targetAttemptYear: '2027',
      preparationLevel: 'Beginner',
      preferredLanguage: 'Bilingual (Hindi & English)',
      selectedPlan: initialPlan,
      transactionRef: '',
      message: '',
      website: '',
    },
  });

  useEffect(() => {
    setValue('selectedPlan', initialPlan);
  }, [initialPlan, setValue]);

  const currentPlan = watch('selectedPlan');
  const activePlanDetails = PLAN_MAP[currentPlan] || PLAN_MAP.edge;
  const isDirectEnrollment = mode === 'direct-enrollment';

  const onSubmit = async (values: EnquiryFormValues) => {
    setServerError(null);

    const cleanedUtr = (values.transactionRef || '').trim().toUpperCase();
    if (isDirectEnrollment && cleanedUtr.length < 6) {
      setError('transactionRef', {
        message: 'Please enter your valid UPI Transaction Reference / UTR (at least 6 characters).',
      });
      return;
    }

    try {
      const response = await api.submitEnquiry({
        ...values,
        submissionType: mode,
        transactionRef: isDirectEnrollment ? cleanedUtr : undefined,
        message: values.message || '',
        consentAccepted: true,
        sourcePage,
        formLoadedAt: formLoadedAtRef.current,
      });

      setSubmittedData(response);
      onSuccess?.(response);
    } catch (err) {
      if (err instanceof ApiRequestError) {
        if (err.fieldErrors) {
          for (const [key, msg] of Object.entries(err.fieldErrors)) {
            if (key in values) {
              setError(key as keyof EnquiryFormValues, { message: msg });
            }
          }
        }
        setServerError(err.message);
      } else {
        setServerError('Unable to submit your enquiry right now. Please try again shortly.');
      }
    }
  };

  if (submittedData) {
    const confirmWhatsappUrl = buildWhatsappLink(SITE_CONFIG.contact.whatsappNumber, {
      type: 'mentorship',
      planLabel: submittedData.selectedPlanName,
      referenceId: submittedData.referenceId,
      transactionRef: submittedData.transactionRef,
      amountInr: submittedData.amountInr,
    });

    const isPaidEnrollment = submittedData.submissionType === 'direct-enrollment';

    return (
      <div
        className="rounded-2xl border border-[#C9972B]/40 bg-[#FDF8EC] p-6 sm:p-8 text-left"
        role="status"
        aria-live="polite"
      >
        <div className="flex items-start gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#071D3B] text-[#C9972B]">
            <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#8F620B]">
              {isPaidEnrollment ? 'Mentorship Enrollment Submitted' : 'Enquiry Recorded'}
            </p>
            <h3 className="mt-1 font-serif text-xl font-bold text-[#071D3B]">
              Thank you, {submittedData.fullName}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#172033]">
              {isPaidEnrollment ? (
                <>
                  Your direct enrollment for <strong>{submittedData.selectedPlanName}</strong>{' '}
                  {submittedData.transactionRef ? (
                    <>
                      (UTR:{' '}
                      <strong className="font-mono text-[#071D3B]">
                        {submittedData.transactionRef}
                      </strong>
                      )
                    </>
                  ) : null}{' '}
                  has been recorded. Send the WhatsApp confirmation below to activate your diagnostic
                  session and personal roadmap.
                </>
              ) : (
                <>
                  Your mentorship enquiry for <strong>{submittedData.selectedPlanName}</strong> has
                  been saved securely.
                </>
              )}
            </p>
            <div className="mt-4 inline-flex flex-wrap items-center gap-2 rounded-xl border border-[#C9972B]/35 bg-white px-4 py-2 text-xs font-medium text-[#071D3B]">
              <span>{isPaidEnrollment ? 'Enrollment ID:' : 'Enquiry Ticket ID:'}</span>
              <span className="font-mono font-bold tracking-wider text-[#8F620B]">
                {isPaidEnrollment ? 'MEN' : 'ENQ'}-{submittedData.referenceId}
              </span>
              <span className="text-[11px] text-[#596579]">
                (Mentorship reference only)
              </span>
            </div>

            <div className="mt-5 rounded-xl border border-[#071D3B]/10 bg-white p-4 text-xs text-[#172033]">
              <p className="font-semibold text-[#071D3B]">Direct Support Channels</p>
              <div className="mt-2.5 flex flex-wrap gap-3">
                {confirmWhatsappUrl && (
                  <a
                    href={confirmWhatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#071D3B] px-3 py-1.5 font-semibold text-[#FFFCF5] transition hover:bg-[#0D2950]"
                  >
                    <MessageCircle className="h-3.5 w-3.5 text-[#C9972B]" aria-hidden="true" />
                    <span>Message on WhatsApp</span>
                  </a>
                )}
                <a
                  href={SITE_CONFIG.contact.phoneHref}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#071D3B]/15 px-3 py-1.5 font-semibold text-[#071D3B] hover:border-[#C9972B]"
                >
                  <Phone className="h-3.5 w-3.5 text-[#8F620B]" aria-hidden="true" />
                  <span>{SITE_CONFIG.contact.phone}</span>
                </a>
                <a
                  href={SITE_CONFIG.contact.emailHref}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#071D3B]/15 px-3 py-1.5 font-semibold text-[#071D3B] hover:border-[#C9972B]"
                >
                  <Mail className="h-3.5 w-3.5 text-[#8F620B]" aria-hidden="true" />
                  <span>{SITE_CONFIG.contact.email}</span>
                </a>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => {
                  setSubmittedData(null);
                  formLoadedAtRef.current = Date.now();
                  reset({
                    fullName: '',
                    email: '',
                    mobile: '',
                    targetExam: 'UPSC Civil Services (CSE)',
                    targetAttemptYear: '2027',
                    preparationLevel: 'Beginner',
                    preferredLanguage: 'Bilingual (Hindi & English)',
                    selectedPlan: initialPlan,
                    message: '',
                    website: '',
                  });
                }}
                className="min-h-[44px] rounded-xl border border-[#071D3B]/20 bg-white px-4 py-2 text-sm font-semibold text-[#071D3B] transition hover:border-[#071D3B]"
              >
                Submit Another Enquiry
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const inputClass =
    'mt-1.5 block w-full min-h-[44px] rounded-xl border border-[#071D3B]/15 bg-white px-3.5 py-2.5 text-sm text-[#172033] placeholder-[#596579]/70 transition focus:border-[#071D3B] focus:outline-none focus:ring-2 focus:ring-[#C9972B]/35';

  const labelClass = 'block text-sm font-medium text-[#071D3B]';
  const errorClass = 'mt-1 text-xs font-medium text-red-700';

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      {/* Honeypot field for automated spam filtering */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor={`website-${sourcePage}`}>Leave this field empty</label>
        <input
          id={`website-${sourcePage}`}
          type="text"
          tabIndex={-1}
          autoComplete="off"
          {...register('website')}
        />
      </div>

      {/* Selected plan summary bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#C9972B]/35 bg-[#FDF8EC] px-4 py-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8F620B]">
            Selected Mentorship Plan
          </p>
          <p className="text-sm font-semibold text-[#071D3B]">
            {activePlanDetails.name} — {activePlanDetails.billingLabel}
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#071D3B] px-2.5 py-1 text-xs font-medium text-[#FFFCF5]">
          <ShieldCheck className="h-3.5 w-3.5 text-[#C9972B]" aria-hidden="true" />
          {isDirectEnrollment ? 'Direct Enrollment • UPI Verification' : 'Enquiry • No Lock-in'}
        </span>
      </div>

      {serverError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-700" aria-hidden="true" />
          <span>{serverError}</span>
        </div>
      )}

      <div className={`grid gap-4 ${compact ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1 md:grid-cols-2'}`}>
        <div>
          <label htmlFor={`fullName-${sourcePage}`} className={labelClass}>
            Full Name <span className="text-red-700">*</span>
          </label>
          <input
            id={`fullName-${sourcePage}`}
            type="text"
            placeholder="e.g., Aarav Sharma"
            aria-invalid={Boolean(errors.fullName)}
            className={inputClass}
            {...register('fullName')}
          />
          {errors.fullName && <p className={errorClass}>{errors.fullName.message}</p>}
        </div>

        <div>
          <label htmlFor={`email-${sourcePage}`} className={labelClass}>
            Email Address <span className="text-red-700">*</span>
          </label>
          <input
            id={`email-${sourcePage}`}
            type="email"
            placeholder="you@example.com"
            aria-invalid={Boolean(errors.email)}
            className={inputClass}
            {...register('email')}
          />
          {errors.email && <p className={errorClass}>{errors.email.message}</p>}
        </div>

        <div>
          <label htmlFor={`mobile-${sourcePage}`} className={labelClass}>
            Mobile Number <span className="text-red-700">*</span>
          </label>
          <input
            id={`mobile-${sourcePage}`}
            type="tel"
            placeholder="10-digit mobile number"
            aria-invalid={Boolean(errors.mobile)}
            className={inputClass}
            {...register('mobile')}
          />
          {errors.mobile && <p className={errorClass}>{errors.mobile.message}</p>}
        </div>

        <div>
          <label htmlFor={`selectedPlan-${sourcePage}`} className={labelClass}>
            Selected Mentorship Plan <span className="text-red-700">*</span>
          </label>
          <select
            id={`selectedPlan-${sourcePage}`}
            aria-invalid={Boolean(errors.selectedPlan)}
            className={inputClass}
            {...register('selectedPlan', {
              onChange: (e) => {
                onPlanChange?.(e.target.value as PlanSlug);
              },
            })}
          >
            {SITE_CONFIG.plans.map((plan) => (
              <option key={plan.slug} value={plan.slug}>
                {plan.shortName} ({plan.billingLabel})
              </option>
            ))}
          </select>
          {errors.selectedPlan && <p className={errorClass}>{errors.selectedPlan.message}</p>}
        </div>

        <div>
          <label htmlFor={`targetExam-${sourcePage}`} className={labelClass}>
            Target Examination <span className="text-red-700">*</span>
          </label>
          <select
            id={`targetExam-${sourcePage}`}
            aria-invalid={Boolean(errors.targetExam)}
            className={inputClass}
            {...register('targetExam')}
          >
            <option value="UPSC Civil Services (CSE)">UPSC Civil Services (CSE)</option>
            <option value="UPSC CSE + State PCS">UPSC CSE + State PCS</option>
            <option value="UPPCS (Uttar Pradesh PCS)">UPPCS (Uttar Pradesh PCS)</option>
            <option value="BPSC (Bihar PCS)">BPSC (Bihar PCS)</option>
            <option value="RAS (Rajasthan Administrative Service)">RAS (Rajasthan)</option>
            <option value="MPPSC (Madhya Pradesh PCS)">MPPSC (Madhya Pradesh)</option>
            <option value="Other State PCS Examination">Other State PCS Examination</option>
          </select>
          {errors.targetExam && <p className={errorClass}>{errors.targetExam.message}</p>}
        </div>

        <div>
          <label htmlFor={`targetAttemptYear-${sourcePage}`} className={labelClass}>
            Target Attempt Year <span className="text-red-700">*</span>
          </label>
          <select
            id={`targetAttemptYear-${sourcePage}`}
            aria-invalid={Boolean(errors.targetAttemptYear)}
            className={inputClass}
            {...register('targetAttemptYear')}
          >
            <option value="2027">2027</option>
            <option value="2028">2028</option>
            <option value="2029">2029</option>
            <option value="2030">2030</option>
            <option value="Undecided">Undecided / Exploring</option>
          </select>
          {errors.targetAttemptYear && (
            <p className={errorClass}>{errors.targetAttemptYear.message}</p>
          )}
        </div>

        <div>
          <label htmlFor={`preparationLevel-${sourcePage}`} className={labelClass}>
            Preparation Level <span className="text-red-700">*</span>
          </label>
          <select
            id={`preparationLevel-${sourcePage}`}
            aria-invalid={Boolean(errors.preparationLevel)}
            className={inputClass}
            {...register('preparationLevel')}
          >
            <option value="Beginner">Beginner (Starting Fresh)</option>
            <option value="College Student">College Student</option>
            <option value="Working Professional">Working Professional</option>
            <option value="Prelims Stage">Prelims Focused / Repeater</option>
            <option value="Mains Stage">Mains Stage Candidate</option>
            <option value="Interview Stage">Interview / Personality Test Stage</option>
          </select>
          {errors.preparationLevel && (
            <p className={errorClass}>{errors.preparationLevel.message}</p>
          )}
        </div>

        <div>
          <label htmlFor={`preferredLanguage-${sourcePage}`} className={labelClass}>
            Preferred Language <span className="text-red-700">*</span>
          </label>
          <select
            id={`preferredLanguage-${sourcePage}`}
            aria-invalid={Boolean(errors.preferredLanguage)}
            className={inputClass}
            {...register('preferredLanguage')}
          >
            <option value="English">English</option>
            <option value="Hindi">Hindi (हिन्दी)</option>
            <option value="Bilingual (Hindi & English)">Bilingual (Hindi &amp; English)</option>
          </select>
          {errors.preferredLanguage && (
            <p className={errorClass}>{errors.preferredLanguage.message}</p>
          )}
        </div>
      </div>

      {isDirectEnrollment && (
        <div>
          <label htmlFor={`transactionRef-${sourcePage}`} className={labelClass}>
            UPI Transaction Reference / UTR <span className="text-red-700">*</span>
          </label>
          <input
            id={`transactionRef-${sourcePage}`}
            type="text"
            placeholder="12-digit UTR or payment reference number"
            aria-invalid={Boolean(errors.transactionRef)}
            className={`${inputClass} font-mono uppercase`}
            {...register('transactionRef')}
          />
          {errors.transactionRef && <p className={errorClass}>{errors.transactionRef.message}</p>}
        </div>
      )}

      <div>
        <label htmlFor={`message-${sourcePage}`} className={labelClass}>
          Preparation Goals or Questions <span className="text-xs font-normal text-[#596579]">(Optional)</span>
        </label>
        <textarea
          id={`message-${sourcePage}`}
          rows={compact ? 3 : 4}
          placeholder="Briefly share your optional subject, previous attempts, or what guidance you are looking for..."
          aria-invalid={Boolean(errors.message)}
          className={`${inputClass} min-h-[88px] resize-y`}
          {...register('message')}
        />
        {errors.message && <p className={errorClass}>{errors.message.message}</p>}
      </div>

      <div>
        <label className="flex cursor-pointer items-start gap-3 text-xs leading-relaxed text-[#596579]">
          <input
            type="checkbox"
            className="mt-0.5 h-5 w-5 shrink-0 rounded border-[#071D3B]/30 text-[#071D3B] focus:ring-[#C9972B]"
            {...register('consentAccepted')}
          />
          <span>
            I consent to RankAstra storing and reviewing the details submitted above to respond to my
            mentorship enquiry in accordance with the{' '}
            <Link to="/privacy-policy" className="font-semibold text-[#071D3B] underline hover:text-[#8F620B]">
              Privacy Policy
            </Link>
            .
          </span>
        </label>
        {errors.consentAccepted && <p className={errorClass}>{errors.consentAccepted.message}</p>}
      </div>

      <div data-protect-bottom-right="true">
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#071D3B] px-6 py-3 text-sm font-semibold text-[#FFFCF5] shadow-institutional transition hover:bg-[#0D2950] disabled:cursor-not-allowed disabled:opacity-70"
        >
        {isSubmitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin text-[#C9972B]" aria-hidden="true" />
            {isDirectEnrollment ? 'Submitting Enrollment...' : 'Submitting Enquiry...'}
          </>
        ) : (
          <>
            <Send className="h-4 w-4 text-[#C9972B]" aria-hidden="true" />
            {isDirectEnrollment ? 'Complete Mentorship Enrollment' : 'Submit Mentorship Enquiry'}
          </>
        )}
        </button>
      </div>

      {!isDirectEnrollment && (
        <p className="text-center text-xs text-[#596579]">
          Ready to join directly?{' '}
          <Link to={`/mentorship/enroll?plan=${currentPlan}`} className="font-semibold text-[#071D3B] underline">
            Proceed to Mentorship Enrollment &amp; UPI Payment
          </Link>
        </p>
      )}
    </form>
  );
};
