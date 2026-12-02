import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Recycle,
  Sprout,
  Leaf,
  RefreshCw,
  Droplets,
  Bug,
  Layers,
  Globe,
  Sun,
  ShieldCheck,
  Info,
} from 'lucide-react';
import {
  ORGANIC_HERO_IMAGE,
  ORGANIC_PRACTICES,
  ORGANIC_BENEFITS,
  GETTING_STARTED_STEPS,
} from '../data/organicData';
import OrganicPracticeCard from '../components/organic/OrganicPracticeCard';

const practiceIcons: Record<string, React.ReactNode> = {
  composting: <Recycle className="w-5 h-5" />,
  vermicomposting: <Sprout className="w-5 h-5" />,
  'green-manure': <Leaf className="w-5 h-5" />,
  'crop-rotation': <RefreshCw className="w-5 h-5" />,
  biofertilizers: <Droplets className="w-5 h-5" />,
  'natural-pest-management': <Bug className="w-5 h-5" />,
};

const benefitIcons: Record<string, React.ReactNode> = {
  'soil-health': <Layers className="w-5 h-5" />,
  biodiversity: <Globe className="w-5 h-5" />,
  'sustainable-farming': <Sun className="w-5 h-5" />,
  'reduced-dependence': <ShieldCheck className="w-5 h-5" />,
};

export const OrganicPage: React.FC = () => {
  const [hasImgError, setHasImgError] = useState<boolean>(false);

  return (
    <div>
      {/* 1. HERO SECTION */}
      <section className="pt-10 pb-14 sm:pt-14 sm:pb-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">

            {/* LEFT COLUMN: HEADING & INTRO */}
            <div className="lg:col-span-6">
              <span className="text-xs font-bold tracking-wider text-[#6B8E76] uppercase block mb-3">
                Sustainable &amp; Regenerative Agriculture
              </span>
              <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-bold text-[#1B4D3E] tracking-tight leading-[1.2] mb-5">
                Grow Naturally. Farm Sustainably.
              </h1>
              <p className="text-base sm:text-lg text-[#5A6B63] leading-relaxed mb-7 max-w-xl">
                Discover practical organic farming methods that enrich living soil, recycle farm nutrients naturally, and help protect crop health for future generations.
              </p>

              <a
                href="#organic-practices"
                className="inline-block w-full sm:w-auto bg-[#1B4D3E] hover:bg-[#143B30] text-white font-medium text-sm sm:text-base px-6 py-3.5 rounded-xl text-center transition duration-150 shadow-sm"
              >
                Explore Organic Practices
              </a>
            </div>

            {/* RIGHT COLUMN: AGRICULTURAL PHOTOGRAPH */}
            <div className="lg:col-span-6">
              <div className="rounded-2xl overflow-hidden border border-[#E6E2D8] shadow-sm bg-white relative aspect-[4/3] sm:aspect-[16/10] lg:aspect-[4/3]">
                {!hasImgError ? (
                  <img
                    src={ORGANIC_HERO_IMAGE}
                    alt="Healthy green paddy crop panicles growing naturally in morning sunlight"
                    className="w-full h-full object-cover object-center"
                    loading="eager"
                    onError={() => setHasImgError(true)}
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-[#FAF8F2] text-[#5A6B63]">
                    <div className="w-12 h-12 rounded-xl bg-white border border-[#E6E2D8] flex items-center justify-center mb-2 text-[#1B4D3E]">
                      <Leaf className="w-6 h-6" />
                    </div>
                    <span className="text-sm font-semibold text-[#1B4D3E]">
                      Organic Farming Awareness
                    </span>
                    <span className="text-xs text-[#5A6B63] mt-0.5">
                      Agricultural image unavailable
                    </span>
                  </div>
                )}
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 2. INTRODUCTION TO ORGANIC FARMING */}
      <section className="py-14 sm:py-16 bg-white border-y border-[#E6E2D8]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <span className="text-xs font-bold tracking-wider text-[#6B8E76] uppercase block mb-2">
              Understanding the Approach
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#1B4D3E] tracking-tight">
              What Is Organic Farming &amp; Why Does It Matter?
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-[#FAF8F2] rounded-2xl p-6 sm:p-7 border border-[#E6E2D8]">
              <h3 className="text-lg font-bold text-[#1B4D3E] mb-3">
                What Organic Farming Means
              </h3>
              <p className="text-sm sm:text-base text-[#5A6B63] leading-relaxed">
                Organic farming is a holistic cultivation system that works alongside natural biological cycles rather than relying on synthetic chemical fertilizers and pesticides. It emphasizes feeding the soil through compost, green manures, crop rotation, and beneficial microorganisms so healthy soil can nourish healthy crops.
              </p>
            </div>

            <div className="bg-[#FAF8F2] rounded-2xl p-6 sm:p-7 border border-[#E6E2D8]">
              <h3 className="text-lg font-bold text-[#1B4D3E] mb-3">
                Why It Matters Today
              </h3>
              <p className="text-sm sm:text-base text-[#5A6B63] leading-relaxed">
                Repeated use of synthetic inputs over many seasons can gradually lower soil organic matter and disrupt earthworms, soil microbes, and insect pollinators. Adopting organic practices helps restore soil vitality, protects clean water supplies, and lowers dependence on external chemical purchases.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. ORGANIC FARMING PRACTICES */}
      <section id="organic-practices" className="py-14 sm:py-16 scroll-mt-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10 sm:mb-12">
            <span className="text-xs font-bold tracking-wider text-[#6B8E76] uppercase block mb-2">
              Field Methods
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#1B4D3E] tracking-tight mb-2">
              Organic Farming Practices
            </h2>
            <p className="text-sm sm:text-base text-[#5A6B63]">
              Practical, proven methods farmers use to build fertile soil and manage crops naturally.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {ORGANIC_PRACTICES.map((practice) => (
              <OrganicPracticeCard
                key={practice.id}
                practice={practice}
                icon={practiceIcons[practice.id]}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 4. BENEFITS OF ORGANIC FARMING */}
      <section className="py-14 sm:py-16 bg-white border-y border-[#E6E2D8]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10 sm:mb-12">
            <span className="text-xs font-bold tracking-wider text-[#6B8E76] uppercase block mb-2">
              Long-Term Value
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#1B4D3E] tracking-tight mb-2">
              Benefits of Organic Farming
            </h2>
            <p className="text-sm sm:text-base text-[#5A6B63]">
              Building organic matter and biodiversity creates healthier farms over time.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {ORGANIC_BENEFITS.map((benefit) => (
              <div
                key={benefit.id}
                className="bg-[#FAF8F2] rounded-2xl p-6 border border-[#E6E2D8] flex flex-col justify-between"
              >
                <div>
                  <div className="w-10 h-10 rounded-xl bg-white border border-[#E6E2D8] text-[#1B4D3E] flex items-center justify-center mb-4">
                    {benefitIcons[benefit.id]}
                  </div>
                  <h3 className="text-base sm:text-lg font-bold text-[#1B4D3E] mb-2">
                    {benefit.title}
                  </h3>
                  <p className="text-sm text-[#5A6B63] leading-relaxed">
                    {benefit.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. GETTING STARTED */}
      <section className="py-14 sm:py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="max-w-2xl">
            <span className="text-xs font-bold tracking-wider text-[#6B8E76] uppercase block mb-2">
              Practical Transition Guide
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#1B4D3E] tracking-tight mb-2">
              Getting Started Step by Step
            </h2>
            <p className="text-sm sm:text-base text-[#5A6B63]">
              Transitioning to organic practices works best gradually. Follow these simple steps to begin safely on your farm.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {GETTING_STARTED_STEPS.map((item) => (
              <div
                key={item.step}
                className="bg-white rounded-2xl p-6 border border-[#E6E2D8] shadow-sm"
              >
                <span className="text-sm font-bold text-[#6B8E76] font-mono block mb-2">
                  Step {item.step}
                </span>
                <h3 className="text-base sm:text-lg font-bold text-[#1B4D3E] mb-2 leading-snug">
                  {item.title}
                </h3>
                <p className="text-sm text-[#5A6B63] leading-relaxed">
                  {item.description}
                </p>
              </div>
            ))}
          </div>

          {/* EDUCATIONAL NOTICE */}
          <div className="bg-white rounded-2xl p-5 sm:p-6 border border-[#E6E2D8] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3 text-xs sm:text-sm text-[#5A6B63] leading-relaxed">
              <Info className="w-5 h-5 text-[#6B8E76] shrink-0 mt-0.5" />
              <p>
                <strong className="text-[#192A24]">Educational Guidance:</strong> Soil recovery and yield outcomes depend on crop variety, local climate, and seasonal care. Always consult your local Krishi Vigyan Kendra (KVK) or agricultural extension officer when adapting organic practices to your region.
              </p>
            </div>
            <Link
              to="/advisory"
              className="shrink-0 bg-[#FAF8F2] hover:bg-[#1B4D3E] text-[#1B4D3E] hover:text-white border border-[#E6E2D8] hover:border-[#1B4D3E] text-xs sm:text-sm font-medium px-5 py-2.5 rounded-xl transition text-center"
            >
              Go to Get Advisory
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default OrganicPage;
