import React from 'react';

interface InstitutionalArchIllustrationProps {
  className?: string;
}

/**
 * Faint classical architectural silhouette inspired by Indian civil services institutions
 * (colonnade arches, dome, fluted columns, and academic finial).
 */
export const InstitutionalArchIllustration: React.FC<InstitutionalArchIllustrationProps> = ({
  className = '',
}) => {
  return (
    <svg
      viewBox="0 0 420 420"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Subtle Finial & Central Dome */}
      <line x1="210" y1="24" x2="210" y2="54" stroke="#C9972B" strokeWidth="2" />
      <circle cx="210" cy="22" r="4" stroke="#C9972B" strokeWidth="1.8" />
      <path d="M188 76 C192 58 202 52 210 52 C218 52 228 58 232 76" stroke="#C9972B" strokeWidth="1.6" />
      <path
        d="M128 160 C130 105 166 76 210 76 C254 76 290 105 292 160"
        stroke="#FFFCF5"
        strokeWidth="1.6"
      />
      <path
        d="M148 160 C150 118 176 92 210 92 C244 92 270 118 272 160"
        stroke="#C9972B"
        strokeWidth="1.1"
        strokeDasharray="4 4"
      />

      {/* Drum / Clerestory Windows */}
      <rect x="116" y="160" width="188" height="28" rx="2" stroke="#FFFCF5" strokeWidth="1.4" />
      {[132, 152, 172, 192, 212, 232, 252, 272].map((x) => (
        <rect key={x} x={x} y="167" width="10" height="14" rx="1" stroke="#C9972B" strokeWidth="1" />
      ))}

      {/* Entablature & Cornice */}
      <line x1="48" y1="196" x2="372" y2="196" stroke="#C9972B" strokeWidth="1.6" />
      <line x1="36" y1="208" x2="384" y2="208" stroke="#FFFCF5" strokeWidth="1.5" />

      {/* Classical Colonnade Pillars */}
      {[60, 104, 148, 272, 316, 360].map((x) => (
        <g key={x}>
          <rect x={x - 9} y="208" width="18" height="8" stroke="#C9972B" strokeWidth="1.2" />
          <line x1={x - 5} y1="216" x2={x - 5} y2="366" stroke="#FFFCF5" strokeWidth="1.3" />
          <line x1={x + 5} y1="216" x2={x + 5} y2="366" stroke="#FFFCF5" strokeWidth="1.3" />
          <rect x={x - 10} y="366" width="20" height="8" stroke="#C9972B" strokeWidth="1.2" />
        </g>
      ))}

      {/* Central Grand Archway */}
      <path
        d="M174 374 L174 268 C174 242 190 226 210 226 C230 226 246 242 246 268 L246 374"
        stroke="#C9972B"
        strokeWidth="1.6"
      />
      <path
        d="M188 374 L188 274 C188 254 198 242 210 242 C222 242 232 254 232 274 L232 374"
        stroke="#FFFCF5"
        strokeWidth="1.1"
      />

      {/* Plinth Steps */}
      <line x1="28" y1="374" x2="392" y2="374" stroke="#FFFCF5" strokeWidth="1.5" />
      <line x1="18" y1="386" x2="402" y2="386" stroke="#C9972B" strokeWidth="1.2" />
    </svg>
  );
};
