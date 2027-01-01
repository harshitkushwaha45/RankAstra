import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { EnquiryModal } from '@/components/common/EnquiryModal';
import { FloatingWhatsApp } from '@/components/common/FloatingWhatsApp';

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { pathname, hash } = useLocation();
  const isPyqWorkspaceRoute =
    pathname.startsWith('/pyq/free') || pathname.startsWith('/pyq/practice');

  useEffect(() => {
    if (isPyqWorkspaceRoute) {
      return;
    }
    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname, hash, isPyqWorkspaceRoute]);

  return (
    <div className="flex min-h-screen flex-col bg-[#FFFCF5] text-[#172033]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-xl focus:bg-[#071D3B] focus:px-4 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-[#FFFCF5]"
      >
        Skip to main content
      </a>

      {!isPyqWorkspaceRoute && <Navbar />}

      <main id="main-content" className="flex-1">
        {children}
      </main>

      <Footer />
      <EnquiryModal />
      <FloatingWhatsApp />
    </div>
  );
};
