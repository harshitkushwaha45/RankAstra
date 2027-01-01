import React from 'react';

interface RankAstraLogoProps {
  variant?: 'light-bg' | 'dark-bg';
  showTagline?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const RankAstraLogo: React.FC<RankAstraLogoProps> = ({
  variant = 'light-bg',
  showTagline = true,
  size = 'md',
  className = '',
}) => {
  const isDarkBg = variant === 'dark-bg';
  const primaryColor = isDarkBg ? '#FFFCF5' : '#071D3B';
  const goldPrimary = '#C9972B';
  const goldShadow = '#A87512';
  const taglineColor = isDarkBg ? '#CBD5E1' : '#596579';

  const iconSizes = {
    sm: 'h-9 w-9',
    md: 'h-11 w-11',
    lg: 'h-14 w-14',
  };

  const wordSizes = {
    sm: 'text-xl',
    md: 'text-2xl',
    lg: 'text-3xl',
  };

  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <svg
        viewBox="0 0 120 110"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`${iconSizes[size]} shrink-0`}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`astraGoldL-${variant}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#E6BA4E" />
            <stop offset="100%" stopColor={goldPrimary} />
          </linearGradient>
          <linearGradient id={`astraGoldR-${variant}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={goldPrimary} />
            <stop offset="100%" stopColor={goldShadow} />
          </linearGradient>
        </defs>

        {/* Upper Compass Arc */}
        <path
          d="M22 61 A38 38 0 0 1 98 61"
          stroke={primaryColor}
          strokeWidth="5.2"
          strokeLinecap="round"
        />

        {/* Top 4-point Compass Star */}
        <path
          d="M60 8 L63.5 18 L73 21.5 L63.5 25 L60 34 L56.5 25 L47 21.5 L56.5 18 Z"
          fill={primaryColor}
        />
        {/* Left 4-point Star */}
        <path
          d="M21 48 L24 56.5 L32 59.5 L24 62.5 L21 71 L18 62.5 L10 59.5 L18 56.5 Z"
          fill={primaryColor}
        />
        {/* Right 4-point Star */}
        <path
          d="M99 48 L102 56.5 L110 59.5 L102 62.5 L99 71 L96 62.5 L88 59.5 L96 56.5 Z"
          fill={primaryColor}
        />

        {/* Faceted Golden Astra / Upward Spear */}
        <path d="M60 22 L46 66 L60 56 Z" fill={`url(#astraGoldL-${variant})`} />
        <path d="M60 22 L74 66 L60 56 Z" fill={`url(#astraGoldR-${variant})`} />
        <path d="M60 56 L55 71 L60 77 L65 71 Z" fill={goldPrimary} />

        {/* Stylized Open Book Wings (Navy top pages + Gold lower pages) */}
        <path
          d="M24 72 C37 70 49 75 60 88 C71 75 83 70 96 72 C84 76 72 82 60 95 C48 82 36 76 24 72 Z"
          fill={primaryColor}
        />
        <path
          d="M29 81 C40 79 50 83 60 94 C70 83 80 79 91 81 C81 84 70 89 60 100 C50 89 39 84 29 81 Z"
          fill={goldPrimary}
        />
        <path
          d="M35 89 C44 88 52 91 60 100 C68 91 76 88 85 89 C76 92 68 96 60 104 C52 96 44 92 35 89 Z"
          fill={goldShadow}
        />
      </svg>

      <span className="flex flex-col leading-none">
        <span className={`font-serif font-bold tracking-tight ${wordSizes[size]}`}>
          <span style={{ color: primaryColor }}>Rank</span>
          <span style={{ color: goldPrimary }}>Astra</span>
        </span>
        {showTagline && (
          <span
            className="mt-1 text-[9.5px] font-semibold uppercase tracking-[0.21em]"
            style={{ color: taglineColor }}
          >
            THE ASPIRANT&rsquo;S EDGE
          </span>
        )}
      </span>
    </span>
  );
};
