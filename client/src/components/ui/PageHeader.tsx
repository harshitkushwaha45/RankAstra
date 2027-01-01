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
    <section className="border-b border-[#071D3B]/10 bg-[#F4F7FB] py-8 sm:py-11">
      <div className="container-shell">
        {/* Institutional Breadcrumb */}
        <nav aria-label="Breadcrumb" className="mb-3 flex items-center gap-1.5 text-xs text-[#596579]">
          <Link to="/" className="font-medium hover:text-[#071D3B]">
            Home
          </Link>
          <ChevronRight className="h-3.5 w-3.5 text-[#8F620B]" aria-hidden="true" />
          <span className="font-semibold text-[#071D3B]" aria-current="page">
            {breadcrumbLabel}
          </span>
        </nav>

        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-3xl">
            <div className="flex items-center gap-2.5">
              <span className="h-[2px] w-7 bg-[#C9972B]" aria-hidden="true" />
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#8F620B]">
                {eyebrow}
              </p>
            </div>
            <h1 className="fluid-h1 mt-2.5 font-serif font-bold text-[#071D3B]">{title}</h1>
            <p className="fluid-lead mt-3 text-[#596579]">{description}</p>
          </div>

          {aside && <div className="shrink-0">{aside}</div>}
        </div>
      </div>
    </section>
  );
};
