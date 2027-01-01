import React from 'react';
import { StoreProduct } from '@/types';

interface StoreProductCoverProps {
  product: StoreProduct;
  compact?: boolean;
}

export const StoreProductCover: React.FC<StoreProductCoverProps> = ({
  product,
  compact = false,
}) => {
  if (product.coverImage) {
    return (
      <div
        className={`overflow-hidden rounded-2xl border border-[#071D3B]/12 bg-[#F4F7FB] ${
          compact ? 'aspect-[16/10]' : 'aspect-[4/4.3]'
        }`}
      >
        <img
          src={product.coverImage}
          alt={`${product.title} cover`}
          className="h-full w-full object-cover"
          loading="lazy"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative flex flex-col justify-between overflow-hidden rounded-2xl border border-[#C9972B]/40 bg-[#071D3B] text-[#FFFCF5] shadow-sm ${
        compact ? 'p-5 min-h-[190px]' : 'p-6 sm:p-7 min-h-[280px]'
      }`}
    >
      {/* Subtle architectural spine rule */}
      <div
        aria-hidden="true"
        className="absolute inset-y-0 left-0 w-1.5 bg-gradient-to-b from-[#C9972B] via-[#E3B752] to-[#A87512]"
      />

      <div className="pl-2">
        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#E3B752]">
          RankAstra Editions &bull; {product.category}
        </p>
        <div className="mt-2.5 h-[1px] w-12 bg-[#C9972B]/60" aria-hidden="true" />
      </div>

      <div className="my-4 pl-2">
        <p className="font-serif text-xl font-bold leading-snug text-[#FFFCF5] sm:text-2xl">
          {product.title}
        </p>
        {product.coverSubtitle && (
          <p className="mt-1.5 text-xs font-medium text-[#CBD5E1]">{product.coverSubtitle}</p>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#FFFCF5]/15 pl-2 pt-3 text-[11px] text-[#CBD5E1]">
        <span>{product.format}</span>
        <span className="font-semibold text-[#E3B752]">{product.language}</span>
      </div>
    </div>
  );
};
