import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, X, ArrowRight, ChevronDown } from 'lucide-react';
import { SITE_CONFIG } from '@/data/siteConfig';
import { RankAstraLogo } from '@/components/common/RankAstraLogo';
import { useEnquiryModal } from '@/hooks/useEnquiryModal';

export const Navbar: React.FC = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [resourcesOpen, setResourcesOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const { openEnquiryModal } = useEnquiryModal();
  const dropdownRef = useRef<HTMLDivElement>(null);
  const hoverOpenedRef = useRef<boolean>(false);

  const isResourcesGroupActive = ['/resources', '/current-affairs', '/faq'].some((prefix) =>
    location.pathname.startsWith(prefix)
  );

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setResourcesOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileOpen(false);
        setResourcesOpen(false);
      }
    };
    const onClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setResourcesOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onClickOutside);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onClickOutside);
    };
  }, []);

  return (
    <header
      className={`sticky top-0 z-40 w-full border-b transition-all duration-200 ${
        scrolled
          ? 'border-[#071D3B]/12 bg-[#FFFCF5]/95 shadow-institutional backdrop-blur-md'
          : 'border-[#071D3B]/8 bg-[#FFFCF5]'
      }`}
    >
      <div className="container-shell flex h-[76px] items-center justify-between gap-2 xl:gap-3">
        {/* Left: Official RankAstra Logo */}
        <Link
          to="/"
          aria-label="RankAstra Home"
          className="inline-flex min-h-[44px] shrink-0 items-center rounded-xl focus-visible:outline-2"
        >
          <RankAstraLogo variant="light-bg" size="sm" />
        </Link>

        {/* Centre: Full Institutional Navigation (Resources groups Resources, Current Affairs & FAQs) */}
        <nav
          aria-label="Main navigation"
          className="hidden min-[1024px]:flex items-center gap-0.5 xl:gap-1"
        >
          {SITE_CONFIG.navigation.map((item) => {
            if (item.to === '/resources') {
              return (
                <div
                  key={item.to}
                  ref={dropdownRef}
                  className="relative"
                  onMouseEnter={() => {
                    if (!resourcesOpen) {
                      hoverOpenedRef.current = true;
                      setResourcesOpen(true);
                    }
                  }}
                  onMouseLeave={() => {
                    hoverOpenedRef.current = false;
                    setResourcesOpen(false);
                  }}
                >
                  <button
                    type="button"
                    aria-expanded={resourcesOpen}
                    aria-haspopup="menu"
                    onClick={() => {
                      if (hoverOpenedRef.current) {
                        hoverOpenedRef.current = false;
                        setResourcesOpen(true);
                      } else {
                        setResourcesOpen((prev) => !prev);
                      }
                    }}
                    className={`relative inline-flex min-h-[44px] whitespace-nowrap items-center gap-1 rounded-xl px-2 py-2 text-[13px] xl:px-2.5 xl:text-sm font-medium transition-colors ${
                      isResourcesGroupActive
                        ? 'text-[#071D3B] font-semibold'
                        : 'text-[#596579] hover:bg-[#F4F7FB] hover:text-[#071D3B]'
                    }`}
                  >
                    <span>Resources</span>
                    <ChevronDown
                      className={`h-3.5 w-3.5 transition-transform duration-150 ${
                        resourcesOpen ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                    {isResourcesGroupActive && (
                      <span
                        aria-hidden="true"
                        className="absolute bottom-1.5 left-2 right-2 h-[2px] rounded-full bg-[#C9972B] xl:left-2.5 xl:right-2.5"
                      />
                    )}
                  </button>

                  {resourcesOpen && (
                    <div className="absolute left-0 top-full z-50 w-72 pt-1.5">
                      <div
                        role="menu"
                        aria-label="Resources and institutional pages"
                        className="rounded-2xl border border-[#071D3B]/12 bg-white p-2 shadow-elevated"
                      >
                        {SITE_CONFIG.resourcesMenuItems.map((sub) => (
                          <NavLink
                            key={sub.to}
                            to={sub.to}
                            role="menuitem"
                            onClick={() => {
                              hoverOpenedRef.current = false;
                              setResourcesOpen(false);
                            }}
                            className={({ isActive }) =>
                              `block rounded-xl px-3.5 py-2.5 transition ${
                                isActive
                                  ? 'bg-[#FDF8EC] text-[#071D3B]'
                                  : 'text-[#172033] hover:bg-[#F4F7FB]'
                              }`
                            }
                          >
                            <p className="text-sm font-semibold text-[#071D3B]">{sub.label}</p>
                            <p className="mt-0.5 text-xs text-[#596579]">{sub.description}</p>
                          </NavLink>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            }

            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `relative inline-flex min-h-[44px] whitespace-nowrap items-center rounded-xl px-2 py-2 text-[13px] xl:px-2.5 xl:text-sm font-medium transition-colors ${
                    isActive
                      ? 'text-[#071D3B] font-semibold'
                      : 'text-[#596579] hover:bg-[#F4F7FB] hover:text-[#071D3B]'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span>{item.label}</span>
                    {isActive && (
                      <span
                        aria-hidden="true"
                        className="absolute bottom-1.5 left-2 right-2 h-[2px] rounded-full bg-[#C9972B] xl:left-2.5 xl:right-2.5"
                      />
                    )}
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Right: Primary Gold CTA + Mobile Hamburger */}
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => openEnquiryModal('edge', 'navbar')}
            className="hidden sm:inline-flex min-h-[44px] whitespace-nowrap items-center gap-1.5 rounded-xl bg-[#C9972B] px-3.5 py-2.5 text-xs font-semibold text-[#071D3B] shadow-sm transition hover:bg-[#B88821] focus-visible:outline-2 xl:px-4 xl:text-sm"
          >
            <span>Get Mentorship</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#071D3B]/15 bg-white text-[#071D3B] transition hover:bg-[#F4F7FB] min-[1024px]:hidden"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Accessible Mobile Navigation Drawer */}
      {mobileOpen && (
        <div
          id="mobile-nav-drawer"
          className="max-h-[calc(100vh-76px)] overflow-y-auto border-t border-[#071D3B]/10 bg-[#FFFCF5] min-[1024px]:hidden"
        >
          <nav aria-label="Mobile navigation" className="container-shell flex flex-col gap-1 py-4">
            {SITE_CONFIG.navigation
              .filter((item) => item.to !== '/resources')
              .map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  className={({ isActive }) =>
                    `flex min-h-[44px] items-center justify-between rounded-xl px-4 py-2.5 text-sm font-medium transition ${
                      isActive
                        ? 'bg-[#071D3B] text-[#FFFCF5] font-semibold'
                        : 'text-[#172033] hover:bg-[#F4F7FB]'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <span>{item.label}</span>
                      {isActive && (
                        <span className="h-2 w-2 rounded-full bg-[#C9972B]" aria-hidden="true" />
                      )}
                    </>
                  )}
                </NavLink>
              ))}

            <div className="mt-2 border-t border-[#071D3B]/10 pt-2">
              <p className="px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#8F620B]">
                Resources &amp; Help
              </p>
              {SITE_CONFIG.resourcesMenuItems.map((sub) => (
                <NavLink
                  key={sub.to}
                  to={sub.to}
                  className={({ isActive }) =>
                    `flex min-h-[44px] items-center justify-between rounded-xl px-4 py-2 text-sm font-medium transition ${
                      isActive
                        ? 'bg-[#071D3B] text-[#FFFCF5] font-semibold'
                        : 'text-[#596579] hover:bg-[#F4F7FB] hover:text-[#071D3B]'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <span>{sub.label}</span>
                      {isActive && (
                        <span className="h-2 w-2 rounded-full bg-[#C9972B]" aria-hidden="true" />
                      )}
                    </>
                  )}
                </NavLink>
              ))}
            </div>

            <div className="mt-3 border-t border-[#071D3B]/10 pt-3">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  openEnquiryModal('edge', 'mobile-navbar');
                }}
                className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#C9972B] px-5 py-3 text-sm font-semibold text-[#071D3B] transition hover:bg-[#B88821]"
              >
                <span>Get Mentorship</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
};
