import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { MessageCircle } from 'lucide-react';
import { getStoreProductBySlug } from '@/data/catalogueConfig';
import { PLAN_MAP, SITE_CONFIG } from '@/data/siteConfig';
import { useEnquiryModal } from '@/hooks/useEnquiryModal';
import { buildWhatsappLink, WhatsappContext } from '@/utils/formatters';

export const FloatingWhatsApp: React.FC = () => {
  const { selectedPlan, isOpen: modalOpen } = useEnquiryModal();
  const { pathname } = useLocation();
  const [inputFocused, setInputFocused] = useState(false);
  const [obstructedByBottomZone, setObstructedByBottomZone] = useState(false);

  // Hide while typing in any form field
  useEffect(() => {
    const onFocusIn = (e: FocusEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') {
        setInputFocused(true);
      }
    };
    const onFocusOut = () => {
      window.setTimeout(() => {
        const tag = document.activeElement?.tagName;
        setInputFocused(tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT');
      }, 60);
    };
    document.addEventListener('focusin', onFocusIn);
    document.addEventListener('focusout', onFocusOut);
    return () => {
      document.removeEventListener('focusin', onFocusIn);
      document.removeEventListener('focusout', onFocusOut);
    };
  }, []);

  // Hide automatically when footer or protected purchase/form actions sit in viewport
  useEffect(() => {
    setObstructedByBottomZone(false);
    const checkTargets = () => {
      const targets = Array.from(
        document.querySelectorAll('footer, [data-protect-bottom-right="true"]')
      );
      if (targets.length === 0 || typeof IntersectionObserver === 'undefined') return undefined;

      const visibleSet = new Set<Element>();
      const observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              visibleSet.add(entry.target);
            } else {
              visibleSet.delete(entry.target);
            }
          }
          setObstructedByBottomZone(visibleSet.size > 0);
        },
        { threshold: 0.02 }
      );

      targets.forEach((el) => observer.observe(el));
      return () => observer.disconnect();
    };

    let cleanup = checkTargets();
    const mainEl = document.getElementById('main-content');
    const mutObserver =
      mainEl && typeof MutationObserver !== 'undefined'
        ? new MutationObserver(() => {
            cleanup?.();
            cleanup = checkTargets();
          })
        : null;

    if (mainEl && mutObserver) {
      mutObserver.observe(mainEl, { childList: true, subtree: true });
    }

    return () => {
      mutObserver?.disconnect();
      cleanup?.();
    };
  }, [pathname]);

  let context: WhatsappContext = { type: 'general' };
  let label = 'WhatsApp Support';

  if (pathname.startsWith('/pyq')) {
    context = { type: 'pyq-support' };
    label = 'PYQ WhatsApp Help';
  } else if (pathname.startsWith('/store/')) {
    const slug = pathname.replace('/store/', '').split('/')[0];
    const product = getStoreProductBySlug(slug);
    if (product?.isPyqFlagship) {
      context = { type: 'pyq-support' };
      label = 'PYQ WhatsApp Help';
    } else if (product) {
      context = {
        type: 'product',
        productTitle: product.title,
        pageUrl: typeof window !== 'undefined' ? window.location.href : undefined,
      };
      label = 'Enquire on WhatsApp';
    }
  } else if (pathname.startsWith('/store')) {
    context = { type: 'general' };
    label = 'Store WhatsApp Help';
  } else if (
    pathname.startsWith('/pricing') ||
    pathname.startsWith('/mentorship') ||
    pathname.startsWith('/contact')
  ) {
    const activePlan = PLAN_MAP[selectedPlan];
    context = {
      type: 'mentorship',
      planLabel: activePlan ? `${activePlan.name} (${activePlan.billingLabel})` : undefined,
    };
    label = 'Mentorship WhatsApp';
  }

  const whatsappUrl = buildWhatsappLink(SITE_CONFIG.contact.whatsappNumber, context);
  const hideOnInteractivePyq =
    pathname.startsWith('/pyq/free') ||
    pathname.startsWith('/pyq/practice') ||
    pathname.startsWith('/pyq/admin');

  if (!whatsappUrl || modalOpen || inputFocused || obstructedByBottomZone || hideOnInteractivePyq) {
    return null;
  }

  return (
    <a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${label} (${SITE_CONFIG.contact.phone})`}
      className="fixed bottom-4 right-4 z-30 inline-flex min-h-[46px] items-center gap-2 rounded-full border border-[#C9972B]/55 bg-[#071D3B] px-3.5 py-2 text-xs font-semibold text-[#FFFCF5] shadow-elevated transition hover:bg-[#0D2950] sm:bottom-5 sm:right-5 sm:px-4 sm:py-2.5 sm:text-sm"
    >
      <MessageCircle className="h-4 w-4 shrink-0 text-[#C9972B] sm:h-5 sm:w-5" aria-hidden="true" />
      <span className="hidden sm:inline">{label}</span>
    </a>
  );
};
