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
        className={`fluid-h2 font-serif font-bold ${
          isDark ? 'text-[#FFFCF5]' : 'text-[#071D3B]'
        }`}
      >
        {title}
      </h2>
      <div
        className={`mt-4 h-[3px] w-16 rounded-full bg-[#C9972B] ${isCenter ? 'mx-auto' : ''}`}
        aria-hidden="true"
      />
      {description && (
        <p
          className={`fluid-lead mt-4 ${
            isDark ? 'text-[#D6DFEC]' : 'text-[#596579]'
          }`}
        >
          {description}
        </p>
      )}
    </div>
  );
};
