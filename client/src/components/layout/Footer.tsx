import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin, MessageCircle, ExternalLink } from 'lucide-react';
import { SITE_CONFIG } from '@/data/siteConfig';
import { RankAstraLogo } from '@/components/common/RankAstraLogo';
import { buildWhatsappLink } from '@/utils/formatters';

export const Footer: React.FC = () => {
  const currentYear = new Date().getFullYear();
  const whatsappUrl = buildWhatsappLink(SITE_CONFIG.contact.whatsappNumber);

  return (
    <footer className="border-t border-[#C9972B]/25 bg-[#071D3B] text-[#FFFCF5]">
      <div className="container-shell pb-16 pt-12 sm:pb-12 sm:pt-14">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {/* Column 1: Brand Identity */}
          <div className="space-y-3">
            <Link to="/" className="inline-block">
              <RankAstraLogo variant="dark-bg" size="sm" />
            </Link>
            <p className="text-xs leading-relaxed text-[#CBD5E1] sm:text-sm">
              Personalised UPSC CSE &amp; State PCS mentorship led by {SITE_CONFIG.founder.name}.
            </p>
            <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#E3B752]">
              The Aspirant&rsquo;s Edge
            </p>
          </div>

          {/* Column 2: Programs & Store */}
          <div>
            <h3 className="font-serif text-sm font-semibold uppercase tracking-wider text-[#FFFCF5]">
              Programs &amp; Practice
            </h3>
            <ul className="mt-3 space-y-1.5 text-sm text-[#CBD5E1]">
              <li>
                <Link to="/" className="inline-flex min-h-[30px] items-center hover:text-[#E3B752]">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/mentorship" className="inline-flex min-h-[30px] items-center hover:text-[#E3B752]">
                  Mentorship
                </Link>
              </li>
              <li>
                <Link to="/subjects" className="inline-flex min-h-[30px] items-center hover:text-[#E3B752]">
                  Subjects
                </Link>
              </li>
              <li>
                <Link to="/pricing" className="inline-flex min-h-[30px] items-center hover:text-[#E3B752]">
                  Pricing &amp; Plan Comparison
                </Link>
              </li>
              <li>
                <Link to="/pyq" className="inline-flex min-h-[30px] items-center hover:text-[#E3B752]">
                  UPSC PYQ Practice
                </Link>
              </li>
              <li>
                <Link to="/store" className="inline-flex min-h-[30px] items-center hover:text-[#E3B752]">
                  RankAstra Store
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Institution, FAQs & Resources */}
          <div>
            <h3 className="font-serif text-sm font-semibold uppercase tracking-wider text-[#FFFCF5]">
              Resources &amp; Support
            </h3>
            <ul className="mt-3 space-y-1.5 text-sm text-[#CBD5E1]">
              <li>
                <Link to="/about" className="inline-flex min-h-[30px] items-center hover:text-[#E3B752]">
                  About Us &amp; Mentor
                </Link>
              </li>
              <li>
                <Link to="/resources" className="inline-flex min-h-[30px] items-center hover:text-[#E3B752]">
                  Study Resources
                </Link>
              </li>
              <li>
                <Link
                  to="/current-affairs"
                  className="inline-flex min-h-[30px] items-center hover:text-[#E3B752]"
                >
                  Current Affairs
                </Link>
              </li>
              <li>
                <Link to="/faq" className="inline-flex min-h-[30px] items-center hover:text-[#E3B752]">
                  Frequently Asked Questions
                </Link>
              </li>
              <li>
                <Link to="/contact" className="inline-flex min-h-[30px] items-center hover:text-[#E3B752]">
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Essential Contact & Socials */}
          <div>
            <h3 className="font-serif text-sm font-semibold uppercase tracking-wider text-[#FFFCF5]">
              Contact &amp; Desk
            </h3>
            <div className="mt-3 space-y-2.5 text-sm text-[#CBD5E1]">
              {SITE_CONFIG.contact.email && (
                <a
                  href={`mailto:${SITE_CONFIG.contact.email}`}
                  className="flex items-start gap-2 hover:text-[#E3B752]"
                >
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#C9972B]" aria-hidden="true" />
                  <span className="break-all">{SITE_CONFIG.contact.email}</span>
                </a>
              )}

              {SITE_CONFIG.contact.phone && (
                <a
                  href={`tel:${SITE_CONFIG.contact.phone.replace(/\s+/g, '')}`}
                  className="flex items-center gap-2 hover:text-[#E3B752]"
                >
                  <Phone className="h-4 w-4 shrink-0 text-[#C9972B]" aria-hidden="true" />
                  <span>{SITE_CONFIG.contact.phone}</span>
                </a>
              )}

              {whatsappUrl && (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 hover:text-[#E3B752]"
                >
                  <MessageCircle className="h-4 w-4 shrink-0 text-[#C9972B]" aria-hidden="true" />
                  <span>WhatsApp Support</span>
                </a>
              )}

              {SITE_CONFIG.contact.address && (
                <p className="flex items-start gap-2">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#C9972B]" aria-hidden="true" />
                  <span>{SITE_CONFIG.contact.address}</span>
                </p>
              )}

              {SITE_CONFIG.social.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-2">
                  {SITE_CONFIG.social.map((item) => (
                    <a
                      key={item.key}
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[32px] items-center gap-1 rounded-lg border border-[#FFFCF5]/20 px-2.5 py-1 text-xs font-medium text-[#FFFCF5] transition hover:border-[#C9972B] hover:text-[#E3B752]"
                    >
                      <span>{item.label}</span>
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Bottom Legal Bar */}
        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-[#FFFCF5]/12 pt-5 text-xs text-[#CBD5E1] sm:flex-row sm:items-center">
          <p>&copy; {currentYear} RankAstra. All Rights Reserved.</p>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <Link to="/privacy-policy" className="hover:text-[#E3B752]">
              Privacy Policy
            </Link>
            <Link to="/terms-and-conditions" className="hover:text-[#E3B752]">
              Terms and Conditions
            </Link>
            <Link to="/cancellation-and-refund-policy" className="hover:text-[#E3B752]">
              Cancellation and Refund Policy
            </Link>
            <Link to="/admin/articles" className="hover:text-[#E3B752]">
              Author &amp; Admin Desk
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
