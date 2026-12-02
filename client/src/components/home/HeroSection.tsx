import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowRight, CheckCircle2, Leaf } from 'lucide-react';

const PRIMARY_HERO_IMG = '/images/hero-bg.png';
const FALLBACK_HERO_IMG = '/images/crops/wheat.jpg';

const renderHeadline = (headlineText: string): React.ReactNode => {
  const saferMatch = headlineText.match(/(Safer\.?)$/i);
  if (saferMatch) {
    const prefix = headlineText.slice(
      0,
      headlineText.length - saferMatch[0].length
    );
    return (
      <>
        {prefix}
        <span className="text-[#84CC16]">{saferMatch[0]}</span>
      </>
    );
  }
  return headlineText;
};

export const HeroSection: React.FC = () => {
  const { t } = useTranslation();
  const [imgSrc, setImgSrc] = useState<string>(PRIMARY_HERO_IMG);
  const headline = t('home.hero.headline');

  return (
    <section
      id="home"
      className="relative w-full overflow-hidden bg-[#173D32]"
    >
      {/* FULL-WIDTH BACKGROUND IMAGE COVERING HERO SECTION */}
      <img
        src={imgSrc}
        alt={t('home.hero.imageAlt')}
        className="absolute inset-0 w-full h-full object-cover object-left md:object-[30%_center] lg:object-center"
        loading="eager"
        onError={() => {
          if (imgSrc !== FALLBACK_HERO_IMG) {
            setImgSrc(FALLBACK_HERO_IMG);
          }
        }}
      />

      {/* DARK GREEN GRADIENT OVERLAY FOR RIGHT-SIDE READABILITY */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[#0F2A22]/80 lg:bg-transparent lg:bg-gradient-to-r lg:from-[#0E2921]/20 lg:via-[#0F2A22]/70 lg:to-[#0E2921]/95"
      />

      {/* CONTENT CONTAINER: VERTICALLY CENTERED, RIGHT-ALIGNED ON DESKTOP */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 min-h-[520px] sm:min-h-[580px] lg:min-h-[640px] flex items-center py-14 sm:py-16 lg:py-20">
        <div className="w-full flex justify-center lg:justify-end">
          <div className="w-full max-w-xl flex flex-col items-center text-center lg:items-start lg:text-left space-y-5 sm:space-y-6">
            {/* BADGE */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 text-xs font-semibold text-emerald-50">
              <span
                aria-hidden="true"
                className="w-2 h-2 rounded-full bg-[#84CC16] shrink-0"
              />
              <span>{t('home.hero.badge')}</span>
            </div>

            {/* HEADLINE WITH LIME "Safer." HIGHLIGHT */}
            <h1 className="max-w-lg text-3xl sm:text-4xl lg:text-5xl font-bold text-white tracking-tight leading-[1.15]">
              {renderHeadline(headline)}
            </h1>

            {/* DESCRIPTION */}
            <p className="text-base sm:text-lg text-emerald-50/90 leading-relaxed">
              {t('home.hero.subtitle')}
            </p>

            {/* PRIMARY LIME CTA & SECONDARY OUTLINE CTA */}
            <div className="w-full sm:w-auto flex flex-col sm:flex-row items-stretch sm:items-center justify-center lg:justify-start gap-3.5 pt-1">
              <Link
                to="/advisory"
                className="inline-flex items-center justify-center gap-2 bg-[#84CC16] hover:bg-[#95d62d] text-[#173D32] font-bold text-sm sm:text-base px-6 py-3.5 rounded-xl transition-all duration-150 shadow-sm hover:-translate-y-0.5"
              >
                <span>{t('home.hero.primaryCta')}</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </Link>

              <Link
                to="/organic"
                className="inline-flex items-center justify-center gap-2 bg-white/10 hover:bg-white/20 backdrop-blur-sm text-white border border-white/35 hover:border-white/55 font-semibold text-sm sm:text-base px-6 py-3.5 rounded-xl transition-all duration-150"
              >
                <Leaf className="w-4 h-4 text-[#BEF264] shrink-0" />
                <span>{t('home.hero.secondaryCta')}</span>
              </Link>
            </div>

            {/* TRUST INDICATORS */}
            <div className="w-full pt-4 flex flex-wrap items-center justify-center lg:justify-start gap-x-5 gap-y-2.5 text-xs sm:text-sm font-medium text-emerald-100/95 border-t border-white/15">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#84CC16] shrink-0" />
                <span>{t('home.hero.pillar1')}</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#84CC16] shrink-0" />
                <span>{t('home.hero.pillar2')}</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#84CC16] shrink-0" />
                <span>{t('home.hero.pillar3')}</span>
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
