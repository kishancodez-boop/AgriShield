import React from 'react';
import { useTranslation } from 'react-i18next';
import {
  Bug,
  ClipboardCheck,
  FlaskConical,
  ShieldCheck,
} from 'lucide-react';

interface StepItem {
  number: string;
  title: string;
  desc: string;
}

const STEP_ICONS = [
  <Bug className="w-5 h-5" key="bug" />,
  <FlaskConical className="w-5 h-5" key="flask" />,
  <ClipboardCheck className="w-5 h-5" key="clip" />,
  <ShieldCheck className="w-5 h-5" key="shield" />,
];

export const HowItWorksSection: React.FC = () => {
  const { t } = useTranslation();
  const steps = t('home.howItWorks.steps', {
    returnObjects: true,
  }) as StepItem[];

  return (
    <section className="py-14 sm:py-16 bg-[#FAF8F2]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-10">
          <span className="text-xs font-bold tracking-wider uppercase text-[#6B8E76] block mb-2">
            {t('home.howItWorks.eyebrow')}
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#173D32] tracking-tight mb-2.5">
            {t('home.howItWorks.heading')}
          </h2>
          <p className="text-sm sm:text-base text-[#5A6B63]">
            {t('home.howItWorks.subheading')}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {Array.isArray(steps) &&
            steps.map((step, index) => (
              <div
                key={step.number}
                className="rounded-2xl bg-white border border-[#E6E2D8] p-5 sm:p-6 flex flex-col justify-between gap-4 hover:border-[#6B8E76] transition-colors"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="w-10 h-10 rounded-xl bg-[#FAF8F2] border border-[#E6E2D8] text-[#1B4D3E] flex items-center justify-center">
                      {STEP_ICONS[index] ?? STEP_ICONS[0]}
                    </div>
                    <span className="text-xs font-mono font-bold text-[#1B4D3E] bg-emerald-100/70 px-2.5 py-1 rounded-full">
                      {step.number}
                    </span>
                  </div>
                  <h3 className="text-base sm:text-lg font-bold text-[#173D32] leading-snug">
                    {step.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#5A6B63] leading-relaxed">
                    {step.desc}
                  </p>
                </div>
              </div>
            ))}
        </div>
      </div>
    </section>
  );
};

export default HowItWorksSection;
