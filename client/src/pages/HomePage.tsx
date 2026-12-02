import React from 'react';
import HeroSection from '../components/home/HeroSection';
import FeatureSection from '../components/home/FeatureSection';
import HowItWorksSection from '../components/home/HowItWorksSection';
import FinalCtaSection from '../components/home/FinalCtaSection';

export const HomePage: React.FC = () => {
  return (
    <>
      <HeroSection />
      <FeatureSection />
      <HowItWorksSection />
      <FinalCtaSection />
    </>
  );
};

export default HomePage;
