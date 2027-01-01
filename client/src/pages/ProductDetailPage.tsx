import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Info,
  MessageCircle,
} from 'lucide-react';
import { getStoreProductBySlug, PYQ_PRODUCT_DETAILS } from '@/data/catalogueConfig';
import { SITE_CONFIG } from '@/data/siteConfig';
import { buildWhatsappLink, formatInr } from '@/utils/formatters';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { StoreProductCover } from '@/components/common/StoreProductCover';
import { PyqActions } from '@/components/common/PyqActions';

export const ProductDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const product = slug ? getStoreProductBySlug(slug) : undefined;
  const [copied, setCopied] = useState(false);

  useDocumentTitle({
    title: product ? `${product.title} — RankAstra Store` : 'Product Not Found — RankAstra Store',
    description: product
      ? product.description
      : 'The requested product was not found in the RankAstra Store catalogue.',
    canonicalPath: `/store/${slug || ''}`,
  });

  if (!product) {
    return (
      <section className="py-16 sm:py-24">
        <div className="container-shell">
          <div className="mx-auto max-w-xl rounded-[20px] border border-[#071D3B]/12 bg-white p-8 text-center shadow-institutional">
            <h1 className="font-serif text-2xl font-bold text-[#071D3B]">Product Not Found</h1>
            <p className="mt-2 text-sm text-[#596579]">
              This store item may have moved or is not currently listed in the catalogue.
            </p>
            <Link
              to="/store"
              className="mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#071D3B] px-5 py-2.5 text-sm font-semibold text-[#FFFCF5]"
            >
              <ArrowLeft className="h-4 w-4 text-[#C9972B]" aria-hidden="true" />
              <span>Back to Store</span>
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const shareUrl =
    typeof window !== 'undefined'
      ? window.location.href
      : `${SITE_CONFIG.brand.siteUrl.replace(/\/+$/, '')}/store/${product.slug}`;

  const whatsappProductHref =
    buildWhatsappLink(SITE_CONFIG.contact.whatsappNumber, {
      type: 'product',
      productTitle: product.title,
      pageUrl: shareUrl,
    }) || SITE_CONFIG.contact.whatsappBaseUrl;

  const handleCopyShareUrl = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // Fallback ignored if clipboard permissions restricted
    }
  };

  return (
    <section className="py-10 sm:py-14">
      <div className="container-shell">
        {/* Breadcrumb & Back link */}
        <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-2 text-xs text-[#596579]">
          <Link to="/" className="hover:text-[#071D3B]">
            Home
          </Link>
          <span aria-hidden="true">/</span>
          <Link to="/store" className="hover:text-[#071D3B]">
            Store
          </Link>
          <span aria-hidden="true">/</span>
          <span className="font-semibold text-[#071D3B]">{product.title}</span>
        </nav>

        <div className="grid gap-8 rounded-[20px] border border-[#071D3B]/12 bg-white p-5 shadow-institutional sm:p-8 lg:grid-cols-12 lg:gap-10">
          {/* Left: Cover */}
          <div className="lg:col-span-5">
            <StoreProductCover product={product} />

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
              <Link
                to="/store"
                className="inline-flex min-h-[40px] items-center gap-1.5 text-xs font-semibold text-[#071D3B] hover:text-[#8F620B]"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>All Store Items</span>
              </Link>

              <button
                type="button"
                onClick={handleCopyShareUrl}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#071D3B]/15 bg-[#FFFCF5] px-3 py-1.5 text-xs font-semibold text-[#071D3B] transition hover:border-[#C9972B]"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                    <span>Link Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5 text-[#8F620B]" aria-hidden="true" />
                    <span>Copy Share Link</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Right: Complete Product Information */}
          <div className="min-w-0 lg:col-span-7">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-lg bg-[#071D3B] px-3 py-1 text-xs font-semibold text-[#FFFCF5]">
                {product.category}
              </span>
              <span className="rounded-lg border border-[#C9972B]/40 bg-[#FDF8EC] px-3 py-1 text-xs font-semibold text-[#8F620B]">
                {product.availability}
              </span>
            </div>

            <h1 className="fluid-h2 mt-3 font-serif font-bold text-[#071D3B]">{product.title}</h1>

            {product.preparedBy && (
              <p className="mt-1.5 text-sm text-[#596579]">
                Prepared by <strong className="text-[#071D3B]">{product.preparedBy}</strong>
              </p>
            )}

            <div className="mt-5 rounded-xl border border-[#C9972B]/35 bg-[#FDF8EC] px-4 py-3.5">
              <p className="font-serif text-2xl font-bold text-[#071D3B] sm:text-3xl">
                {formatInr(product.priceInr)}
              </p>
              <p className="mt-0.5 text-xs font-medium text-[#8F620B]">{product.priceLabel}</p>
            </div>

            <p className="mt-5 text-sm leading-relaxed text-[#172033] sm:text-base">
              {product.description}
            </p>

            {/* Metadata grid */}
            <dl className="mt-5 grid gap-3 rounded-xl border border-[#071D3B]/10 bg-[#F4F7FB] p-4 text-xs sm:grid-cols-2">
              <div>
                <dt className="font-semibold uppercase tracking-wider text-[#596579]">Format</dt>
                <dd className="mt-0.5 font-semibold text-[#071D3B]">{product.format}</dd>
              </div>
              <div>
                <dt className="font-semibold uppercase tracking-wider text-[#596579]">Language</dt>
                <dd className="mt-0.5 font-semibold text-[#071D3B]">{product.language}</dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="font-semibold uppercase tracking-wider text-[#596579]">
                  Access / Delivery Details
                </dt>
                <dd className="mt-0.5 leading-relaxed text-[#172033]">
                  {product.deliveryOrAccessInstructions}
                </dd>
              </div>
            </dl>

            {product.highlights && product.highlights.length > 0 && (
              <div className="mt-6">
                <h2 className="font-serif text-lg font-bold text-[#071D3B]">Key Highlights</h2>
                <ul className="mt-3 space-y-2 text-sm text-[#172033]">
                  {product.highlights.map((pt) => (
                    <li key={pt} className="flex items-start gap-2.5">
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#8F620B]"
                        aria-hidden="true"
                      />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Primary Product Action */}
            <div className="mt-7 border-t border-[#071D3B]/10 pt-6">
              {product.isPyqFlagship ? (
                <PyqActions variant="on-light" />
              ) : product.approvedPurchaseUrl ? (
                <a
                  href={product.approvedPurchaseUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#071D3B] px-6 py-3 text-sm font-semibold text-[#FFFCF5] transition hover:bg-[#0D2950]"
                >
                  <span>Proceed to Approved Checkout</span>
                  <ExternalLink className="h-4 w-4 text-[#C9972B]" aria-hidden="true" />
                </a>
              ) : (
                <div data-protect-bottom-right="true">
                  <a
                    href={whatsappProductHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#071D3B] px-6 py-3 text-sm font-semibold text-[#FFFCF5] transition hover:bg-[#0D2950]"
                  >
                    <MessageCircle className="h-4 w-4 text-[#C9972B]" aria-hidden="true" />
                    <span>Enquire on WhatsApp</span>
                  </a>
                  <p className="mt-2 text-xs text-[#596579]">
                    Enquiring opens a pre-filled WhatsApp message to request payment &amp;
                    access details; submitting an enquiry is not a completed order.
                  </p>
                </div>
              )}
            </div>

            {product.isPyqFlagship && (
              <div className="mt-6 rounded-xl border border-[#071D3B]/10 bg-[#FFFCF5] p-4 text-xs leading-relaxed text-[#596579]">
                <div className="flex items-start gap-2.5">
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#8F620B]" aria-hidden="true" />
                  <p>
                    {PYQ_PRODUCT_DETAILS.title} uses its single dedicated registration flow (₹99
                    one-time). For full specifications, visit the{' '}
                    <Link to="/pyq" className="font-semibold text-[#071D3B] underline">
                      dedicated PYQ Practice page
                    </Link>
                    .
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
