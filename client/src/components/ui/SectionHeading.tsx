import React from 'react';

interface SectionHeadingProps {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: 'left' | 'center';
  theme?: 'light' | 'dark';
  className?: string;
}

export const SectionHeading: React.FC<SectionHeadingProps> = ({
  eyebrow,
  title,
  description,
  align = 'center',
  theme = 'light',
  className = '',
}) => {
  const isCenter = align === 'center';
  const isDark = theme === 'dark';

  return (
    <div
      className={`${isCenter ? 'mx-auto max-w-3xl text-center' : 'max-w-3xl text-left'} ${className}`}
    >
      {eyebrow && (
        <p
          className={`mb-2.5 text-xs font-semibold uppercase tracking-[0.2em] ${
            isDark ? 'text-[#E3B752]' : 'text-[#8F620B]'
          }`}
        >
          {eyebrow}
        </p>
      )}
      <h2
        className={`fluid-h2 font-serif font-bold tracking-tight ${
          isDark ? 'text-[#FFFCF5]' : 'text-[#071D3B]'
        }`}
      >
        {title}
      </h2>
      {description && (
        <p
          className={`mt-2.5 text-sm leading-relaxed sm:text-base ${
            isDark ? 'text-[#D6DFEC]' : 'text-[#596579]'
          }`}
        >
          {description}
        </p>
      )}
    </div>
  );
};
