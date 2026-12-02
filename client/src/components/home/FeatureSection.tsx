import React from 'react';
import { useTranslation } from 'react-i18next';
import { ClipboardCheck, FlaskConical, Leaf, ShieldCheck } from 'lucide-react';
import FeatureCard, { FeatureCardProps } from './FeatureCard';

export const FeatureSection: React.FC = () => {
  const { t } = useTranslation();

  const modules: FeatureCardProps[] = [
    {
      id: 'soil-test',
      icon: <FlaskConical className="w-5 h-5" />,
      title: t('home.features.cards.soil.title'),
      description: t('home.features.cards.soil.desc'),
      linkText: t('home.features.cards.soil.link'),
      linkTo: '/soil-test',
    },
    {
      id: 'advisory',
      icon: <ClipboardCheck className="w-5 h-5" />,
      title: t('home.features.cards.advisory.title'),
      description: t('home.features.cards.advisory.desc'),
      linkText: t('home.features.cards.advisory.link'),
      linkTo: '/advisory',
    },
    {
      id: 'pesticides',
      icon: <ShieldCheck className="w-5 h-5" />,
      title: t('home.features.cards.pesticide.title'),
      description: t('home.features.cards.pesticide.desc'),
      linkText: t('home.features.cards.pesticide.link'),
      linkTo: '/pesticides',
    },
    {
      id: 'organic',
      icon: <Leaf className="w-5 h-5" />,
      title: t('home.features.cards.organic.title'),
      description: t('home.features.cards.organic.desc'),
      linkText: t('home.features.cards.organic.link'),
      linkTo: '/organic',
    },
  ];

  return (
    <section id="features" className="py-14 sm:py-16 bg-white border-y border-[#E6E2D8]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-10">
          <span className="text-xs font-bold tracking-wider uppercase text-[#6B8E76] block mb-2">
            {t('home.features.eyebrow')}
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#173D32] tracking-tight mb-2.5">
            {t('home.features.heading')}
          </h2>
          <p className="text-sm sm:text-base text-[#5A6B63]">
            {t('home.features.subheading')}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {modules.map((module) => (
            <FeatureCard
              key={module.id}
              id={module.id}
              icon={module.icon}
              title={module.title}
              description={module.description}
              linkText={module.linkText}
              linkTo={module.linkTo}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeatureSection;
