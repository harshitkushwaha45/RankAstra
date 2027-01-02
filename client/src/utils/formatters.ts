export const formatInr = (amount: number): string => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
};

export const formatDisplayDate = (isoDate: string): string => {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
};

export type WhatsappContext =
  | {
      type: 'mentorship';
      planLabel?: string;
      referenceId?: string;
      transactionRef?: string;
      amountInr?: number;
    }
  | { type: 'pyq-sample' }
  | { type: 'pyq-full-access' }
  | { type: 'pyq-support' }
  | { type: 'books' }
  | { type: 'tests' }
  | { type: 'product'; productTitle: string; pageUrl?: string }
  | { type: 'general' };

export const buildWhatsappMessage = (context: WhatsappContext = { type: 'general' }): string => {
  switch (context.type) {
    case 'mentorship':
      if (context.planLabel && context.referenceId && context.transactionRef) {
        const amtText = context.amountInr ? ` (₹${context.amountInr.toLocaleString('en-IN')})` : '';
        return `Hello RankAstra, I have completed UPI payment${amtText} (UTR: ${context.transactionRef}) to join ${context.planLabel} (Enrollment Ref: MEN-${context.referenceId}). Please confirm my 1-on-1 mentorship onboarding schedule.`;
      }
      if (context.planLabel && context.referenceId) {
        return `Hello RankAstra, I have submitted my mentorship enquiry for ${context.planLabel} (Enquiry ID: ENQ-${context.referenceId}). Please share the next diagnostic onboarding steps.`;
      }
      if (context.planLabel) {
        return `Hello RankAstra Team, I would like to enquire about the ${context.planLabel} mentorship program for my UPSC/State PCS preparation.`;
      }
      return 'Hello RankAstra Team, I would like to enquire about personalised UPSC / State PCS mentorship.';

    case 'pyq-sample':
      return 'Hello RankAstra, I would like to access the free 300-question sample of UPSC PYQ Intelligence. Please share the verified practice link.';

    case 'pyq-full-access':
      return 'Hello RankAstra, I would like to register for full lifetime access to UPSC PYQ Intelligence (₹99, 3,657 UPSC Prelims GS Paper I questions 1995–2026). Please share the verified registration link and access steps.';

    case 'pyq-support':
      return 'Hello RankAstra, I need support regarding UPSC PYQ Intelligence (1995–2026 Prelims GS Paper I).';

    case 'books':
      return 'Hello RankAstra, I would like to ask about UPSC / State PCS books and study editions available through RankAstra Store.';

    case 'tests':
      return 'Hello RankAstra, I would like to ask about UPSC / State PCS test series and individual tests available through RankAstra Store.';

    case 'product': {
      const urlSuffix = context.pageUrl ? ` (${context.pageUrl})` : '';
      return `Hello RankAstra, I’m interested in ${context.productTitle}${urlSuffix}. Could you share the purchase and access details?`;
    }

    case 'general':
    default:
      return 'Hello RankAstra Team, I would like to connect regarding UPSC / State PCS mentorship, PYQ practice or study store details.';
  }
};

export const buildWhatsappLink = (
  rawNumber: string,
  contextOrPlanLabel?: WhatsappContext | string
): string | null => {
  const digits = rawNumber.replace(/\D/g, '');
  if (!digits || digits.length < 10) return null;

  let message: string;
  if (typeof contextOrPlanLabel === 'string') {
    message = buildWhatsappMessage({ type: 'mentorship', planLabel: contextOrPlanLabel });
  } else if (contextOrPlanLabel) {
    message = buildWhatsappMessage(contextOrPlanLabel);
  } else {
    message = buildWhatsappMessage({ type: 'general' });
  }

  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
};
