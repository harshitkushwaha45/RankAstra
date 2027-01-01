import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

interface PageHeaderProps {
  eyebrow: string;
  title: React.ReactNode;
  description: string;
  breadcrumbLabel: string;
  aside?: React.ReactNode;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  eyebrow,
  title,
  description,
  breadcrumbLabel,
  aside,
}) => {
  return (
    <section className="border-b border-[#071D3B]/10 bg-[#F4F7FB] py-6 sm:py-8">
      <div className="container-shell">
        <nav aria-label="Breadcrumb" className="mb-2.5 flex items-center gap-1.5 text-xs text-[#596579]">
          <Link to="/" className="font-medium hover:text-[#071D3B]">
            Home
          </Link>
          <ChevronRight className="h-3.5 w-3.5 text-[#8F620B]" aria-hidden="true" />
          <span className="font-semibold text-[#071D3B]" aria-current="page">
            {breadcrumbLabel}
          </span>
        </nav>

        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div className="max-w-3xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#8F620B]">
              {eyebrow}
            </p>
            <h1 className="mt-1 font-serif text-2xl font-bold tracking-tight text-[#071D3B] sm:text-3xl">
              {title}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[#596579] sm:text-[15px]">
              {description}
            </p>
          </div>

          {aside && <div className="shrink-0">{aside}</div>}
        </div>
      </div>
    </section>
  );
};
