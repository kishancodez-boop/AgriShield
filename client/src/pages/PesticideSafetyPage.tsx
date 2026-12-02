import React from 'react';
import { Link } from 'react-router-dom';
import { Info } from 'lucide-react';
import { PESTICIDE_MODULES } from '../data/pesticideSafetyData';
import ModuleCard from '../components/pesticides/ModuleCard';

export const PesticideSafetyPage: React.FC = () => {
  return (
    <div className="py-10 sm:py-14">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 sm:space-y-12">

        {/* PAGE INTRODUCTION */}
        <section className="space-y-6">
          <div className="max-w-3xl">
            <span className="text-xs font-bold tracking-wider text-[#6B8E76] uppercase block mb-2">
              Farmer Health &amp; Responsible Practices
            </span>
            <h1 className="text-3xl sm:text-4xl font-bold text-[#1B4D3E] tracking-tight mb-3">
              Pesticide Usage Advisory
            </h1>
            <p className="text-sm sm:text-base text-[#5A6B63] leading-relaxed">
              Select a safety module below to review clear, step-by-step guidance on preparation, protective equipment, safe spraying, storage, and protecting farmland ecosystems.
            </p>
          </div>

          {/* LABEL & OFFICIAL GUIDANCE NOTICE */}
          <div className="bg-white rounded-2xl p-5 sm:p-6 border border-[#E6E2D8] shadow-sm flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-[#FAF8F2] border border-[#E6E2D8] text-[#1B4D3E] flex items-center justify-center shrink-0">
              <Info className="w-5 h-5" />
            </div>
            <div className="text-xs sm:text-sm text-[#5A6B63] leading-relaxed space-y-1.5">
              <h2 className="text-sm sm:text-base font-bold text-[#1B4D3E]">
                Always Follow the Product Label &amp; Official Recommendations
              </h2>
              <p>
                AgriShield provides educational safety awareness only and never prescribes chemical products, dosages, dilution ratios, or waiting periods. Always follow the official product label and consult your local agricultural officer or Krishi Vigyan Kendra (KVK). Where appropriate, start with{' '}
                <Link to="/advisory" className="font-semibold text-[#1B4D3E] hover:underline">
                  Get Advisory
                </Link>{' '}
                and{' '}
                <Link to="/organic" className="font-semibold text-[#1B4D3E] hover:underline">
                  organic farming practices
                </Link>
                .
              </p>
            </div>
          </div>
        </section>

        {/* SIX MODULE CARDS GRID */}
        <section aria-label="Pesticide Safety Modules">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {PESTICIDE_MODULES.map((module) => (
              <ModuleCard key={module.slug} module={module} />
            ))}
          </div>
        </section>

      </div>
    </div>
  );
};

export default PesticideSafetyPage;
