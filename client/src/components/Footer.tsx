import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ChevronRight, Leaf, Shield, Sprout } from 'lucide-react';

interface FooterLinkItem {
  label: string;
  to: string;
}

export const Footer: React.FC = () => {
  const { t } = useTranslation();

  const exploreLinks: FooterLinkItem[] = [
    { label: t('nav.home'), to: '/' },
    { label: t('nav.advisory'), to: '/advisory' },
    { label: t('nav.soilTest'), to: '/soil-test' },
    { label: t('nav.organic'), to: '/organic' },
  ];

  const resourceLinks: FooterLinkItem[] = [
    { label: t('nav.pesticides'), to: '/pesticides' },
    {
      label: t('footer.safeApplication'),
      to: '/pesticides/safe-application-practices',
    },
    {
      label: t('footer.ipmPractices'),
      to: '/pesticides/before-using-pesticides',
    },
  ];

  return (
    <footer className="bg-[#173D32] text-white border-t border-[#235648]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-8">
        {/* TOP GRID: BRAND + EXPLORE + RESOURCES */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-10 pb-10 border-b border-white/10">
          {/* 1. BRAND SECTION */}
          <div className="sm:col-span-2 lg:col-span-6 space-y-4">
            <Link
              to="/"
              className="inline-flex items-center gap-3 group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#84CC16] rounded-xl"
            >
              <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center shadow-sm group-hover:border-[#84CC16]/60 transition-colors">
                <Shield className="w-5 h-5 text-[#84CC16]" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xl font-bold tracking-tight text-white leading-none">
                    {t('brand.name')}
                  </span>
                  <span
                    aria-hidden="true"
                    className="w-2 h-2 rounded-full bg-[#84CC16]"
                  />
                </div>
                <span className="text-xs font-medium text-[#A8C6B6] block mt-1">
                  {t('brand.subtitle')}
                </span>
              </div>
            </Link>

            <p className="text-base sm:text-lg font-semibold text-emerald-100 tracking-tight">
              {t('footer.headline')}
            </p>

            <p className="text-sm text-[#B7D0C3] leading-relaxed max-w-md">
              {t('footer.description')}
            </p>
          </div>

          {/* 2. EXPLORE LINKS */}
          <div className="lg:col-span-3 space-y-3.5">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#9BBFB0]">
              {t('footer.explore')}
            </h2>
            <ul className="space-y-2.5">
              {exploreLinks.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="group inline-flex items-center gap-1.5 text-sm text-emerald-50/90 hover:text-[#BEF264] transition-colors"
                  >
                    <ChevronRight className="w-3.5 h-3.5 text-[#6B8E76] group-hover:text-[#84CC16] group-hover:translate-x-0.5 transition-all shrink-0" />
                    <span>{item.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* 3. RESOURCES */}
          <div className="lg:col-span-3 space-y-3.5">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#9BBFB0]">
              {t('footer.resources')}
            </h2>
            <ul className="space-y-2.5">
              {resourceLinks.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="group inline-flex items-center gap-1.5 text-sm text-emerald-50/90 hover:text-[#BEF264] transition-colors"
                  >
                    <ChevronRight className="w-3.5 h-3.5 text-[#6B8E76] group-hover:text-[#84CC16] group-hover:translate-x-0.5 transition-all shrink-0" />
                    <span>{item.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* 4. BOTTOM SECTION */}
        <div className="pt-6 flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs text-[#A8C6B6]">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
            <span className="font-semibold text-white">
              {t('footer.copyright')}
            </span>
            <span className="inline-flex items-center gap-1.5 text-[#B7D0C3]">
              <Sprout className="w-3.5 h-3.5 text-[#84CC16] shrink-0" />
              <span>{t('footer.sustainableMessage')}</span>
            </span>
          </div>

          <div className="inline-flex items-start sm:items-center gap-2 text-[#9BBFB0]">
            <Leaf className="w-3.5 h-3.5 text-[#6B8E76] shrink-0 mt-0.5 sm:mt-0" />
            <span>{t('footer.disclaimer')}</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
