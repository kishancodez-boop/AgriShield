import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowRight, FlaskConical } from 'lucide-react';

export const FinalCtaSection: React.FC = () => {
  const { t } = useTranslation();

  return (
    <section className="pb-14 sm:pb-16 bg-[#FAF8F2]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-[#1B4D3E] text-white rounded-3xl border border-[#286653] p-8 sm:p-10 lg:p-12 shadow-sm flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8">
          <div className="max-w-2xl space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-emerald-100 text-xs font-semibold">
              <span
                aria-hidden="true"
                className="w-2 h-2 rounded-full bg-[#84CC16]"
              />
              <span>{t('home.finalCta.badge')}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
              {t('home.finalCta.heading')}
            </h2>
            <p className="text-sm sm:text-base text-emerald-100/90 leading-relaxed">
              {t('home.finalCta.subtitle')}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
            <Link
              to="/advisory"
              className="inline-flex items-center justify-center gap-2 bg-[#84CC16] hover:bg-[#95d62d] text-[#173D32] font-bold text-sm sm:text-base px-6 py-3.5 rounded-xl transition-all duration-150 shadow-sm hover:-translate-y-0.5"
            >
              <span>{t('home.finalCta.primaryCta')}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            <Link
              to="/soil-test"
              className="inline-flex items-center justify-center gap-2 bg-white/10 hover:bg-white/15 border border-white/25 text-white font-semibold text-sm sm:text-base px-6 py-3.5 rounded-xl transition-colors"
            >
              <FlaskConical className="w-4 h-4 text-[#BEF264]" />
              <span>{t('home.finalCta.secondaryCta')}</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default FinalCtaSection;
