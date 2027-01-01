import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpenCheck, KeyRound } from 'lucide-react';
import { PYQ_ROUTES } from '@/data/catalogueConfig';

interface PyqActionsProps {
  variant?: 'on-dark' | 'on-light';
  compact?: boolean;
  showSubNote?: boolean;
}

export const PyqActions: React.FC<PyqActionsProps> = ({
  variant = 'on-light',
  compact = false,
  showSubNote = false,
}) => {
  const isDark = variant === 'on-dark';

  const primaryBtnClass =
    'inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#C9972B] px-5 py-3 text-sm font-semibold text-[#071D3B] shadow-sm transition hover:bg-[#D9AC4A] focus-visible:outline-2';

  const secondaryBtnClass = isDark
    ? 'inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-[#FFFCF5]/30 bg-[#0D2950] px-5 py-3 text-sm font-semibold text-[#FFFCF5] transition hover:border-[#C9972B] hover:bg-[#163765]'
    : 'inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-[#071D3B]/20 bg-white px-5 py-3 text-sm font-semibold text-[#071D3B] transition hover:border-[#C9972B] hover:bg-[#FDF8EC]';

  return (
    <div data-protect-bottom-right="true">
      <div className={`flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center ${compact ? '' : 'mt-1'}`}>
        <Link to={PYQ_ROUTES.freeSample} className={primaryBtnClass}>
          <BookOpenCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Try 300 questions free</span>
          <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
        </Link>

        <Link to={PYQ_ROUTES.register} className={secondaryBtnClass}>
          <KeyRound
            className={`h-4 w-4 shrink-0 ${isDark ? 'text-[#E3B752]' : 'text-[#8F620B]'}`}
            aria-hidden="true"
          />
          <span>Register for full access · ₹99</span>
        </Link>
      </div>

      {showSubNote && (
        <p className={`mt-2.5 text-xs ${isDark ? 'text-[#CBD5E1]' : 'text-[#596579]'}`}>
          Practise inside RankAstra with automatic local progress saving and bilingual EN/हिन्दी toggle.
        </p>
      )}
    </div>
  );
};
