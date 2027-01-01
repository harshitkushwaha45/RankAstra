import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Award, BookOpen, GraduationCap, Quote, Users } from 'lucide-react';
import founderPortraitWebp from '@/assets/founder-portrait.webp';
import founderPortraitPng from '@/assets/founder-portrait.png';
import { SITE_CONFIG } from '@/data/siteConfig';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { MotionReveal } from '@/components/ui/MotionReveal';

interface MentorSectionProps {
  showCta?: boolean;
  compact?: boolean;
}

export const MentorSection: React.FC<MentorSectionProps> = ({
  showCta = true,
  compact = false,
}) => {
  const credentialIcons = [GraduationCap, Award, Users, BookOpen];

  return (
    <section
      id="meet-your-mentor"
      className={`border-b border-[#071D3B]/10 bg-[#FFFCF5] ${
        compact ? 'py-10 sm:py-12' : 'py-16 sm:py-20'
      }`}
    >
      <div className="container-shell">
        <div
          className={`grid items-start gap-8 lg:grid-cols-12 ${
            compact ? 'lg:gap-10' : 'gap-10 lg:gap-12'
          }`}
        >
          {/* Left Column: Academic Dossier Portrait + Pedagogical Statement */}
          <MotionReveal className={compact ? 'lg:col-span-4' : 'lg:col-span-5'}>
            <div
              className={`mx-auto overflow-hidden rounded-[20px] border border-[#071D3B]/12 bg-white shadow-institutional ${
                compact ? 'max-w-[240px] sm:max-w-[250px]' : 'max-w-[430px]'
              }`}
            >
              {/* Upper Recessed Frame */}
              <div
                className={`border-b border-[#C9972B]/35 bg-[#071D3B] ${
                  compact ? 'p-3' : 'p-4 sm:p-5'
                }`}
              >
                <div
                  className={`flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.16em] text-[#E3B752] ${
                    compact ? 'mb-2' : 'mb-3 text-[11px]'
                  }`}
                >
                  <span>Academic Leadership</span>
                  <span>RankAstra</span>
                </div>

                <div className="overflow-hidden rounded-xl border border-[#C9972B]/25 bg-[#041328]">
                  <picture>
                    <source srcSet={founderPortraitWebp} type="image/webp" />
                    <img
                      src={founderPortraitPng}
                      alt={`${SITE_CONFIG.founder.name}, ${SITE_CONFIG.founder.designation}`}
                      width={960}
                      height={980}
                      loading="lazy"
                      className={`w-full object-cover object-top ${
                        compact ? 'aspect-square' : 'aspect-[4/3.6]'
                      }`}
                    />
                  </picture>
                </div>
              </div>

              {/* Lower Editorial Note & Identity */}
              <div className={compact ? 'p-3.5 text-center' : 'p-6'}>
                <p className={`font-serif font-bold text-[#071D3B] ${compact ? 'text-base' : 'text-xl'}`}>
                  {SITE_CONFIG.founder.name}
                </p>
                <p className="mt-0.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#8F620B]">
                  {SITE_CONFIG.founder.designation}
                </p>

                {!compact && (
                  <blockquote className="mt-5 rounded-xl border-l-2 border-[#C9972B] bg-[#FDF8EC] p-4 text-xs italic leading-relaxed text-[#172033] sm:text-sm">
                    <Quote className="mb-1.5 h-4 w-4 text-[#8F620B]" aria-hidden="true" />
                    &ldquo;Civil services aspirants need honest diagnosis, disciplined source
                    selection and consistent one-to-one accountability—not fragmented material
                    overload.&rdquo;
                  </blockquote>
                )}
              </div>
            </div>
          </MotionReveal>

          {/* Right Column: Verified Credentials, Prior Platforms & Biography */}
          <MotionReveal delay={0.05} className={compact ? 'lg:col-span-8' : 'lg:col-span-7'}>
            <SectionHeading
              eyebrow="Meet Your Mentor"
              title={SITE_CONFIG.founder.name}
              align="left"
            />
            <p className="mt-2 text-sm font-semibold uppercase tracking-[0.14em] text-[#8F620B]">
              {SITE_CONFIG.founder.designation}
            </p>

            {/* Verified Credentials Grid */}
            <div className="mt-6 grid gap-3.5 sm:grid-cols-2">
              {SITE_CONFIG.founder.verifiedCredentials.map((cred, idx) => {
                const Icon = credentialIcons[idx] || Award;
                return (
                  <div
                    key={cred.label}
                    className="flex items-start gap-3 rounded-xl border border-[#071D3B]/10 bg-white p-4 shadow-sm"
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#FDF8EC] text-[#8F620B]">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-[#071D3B]">{cred.label}</p>
                      <p className="mt-0.5 text-xs leading-relaxed text-[#596579]">
                        {cred.detail}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Prior Teaching Platforms presented neutrally */}
            <div className="mt-5 rounded-xl border border-[#C9972B]/30 bg-[#F4F7FB] p-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[#071D3B]">
                  Prior Teaching Platforms:
                </span>
                {SITE_CONFIG.founder.platformAssociations.map((platform) => (
                  <span
                    key={platform}
                    className="rounded-lg border border-[#071D3B]/12 bg-white px-2.5 py-1 text-xs font-medium text-[#071D3B]"
                  >
                    {platform}
                  </span>
                ))}
              </div>
              <p className="mt-2 text-xs leading-relaxed text-[#596579]">
                {SITE_CONFIG.founder.academicAssociationsNote}
              </p>
            </div>

            {/* Verified Biography */}
            <div className="mt-5 space-y-3 text-sm leading-relaxed text-[#172033]">
              {(compact ? SITE_CONFIG.founder.biography.slice(0, 1) : SITE_CONFIG.founder.biography).map(
                (paragraph) => (
                  <p key={paragraph.slice(0, 24)}>{paragraph}</p>
                )
              )}
            </div>

            {showCta && (
              <div className="mt-7">
                <Link
                  to="/about"
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-[#071D3B] px-6 py-3 text-sm font-semibold text-[#FFFCF5] shadow-institutional transition hover:bg-[#0D2950]"
                >
                  <span>Know More About Your Mentor</span>
                  <ArrowRight className="h-4 w-4 text-[#C9972B]" aria-hidden="true" />
                </Link>
              </div>
            )}
          </MotionReveal>
        </div>
      </div>
    </section>
  );
};
