import React, { useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  ShieldAlert,
  Info,
} from 'lucide-react';
import { PESTICIDE_MODULES } from '../data/pesticideSafetyData';
import SafetyCard from '../components/pesticides/SafetyCard';
import { getModuleIcon, getSafetyItemIcon } from '../components/pesticides/pesticideIcons';

export const PesticideModulePage: React.FC = () => {
  const { moduleSlug } = useParams<{ moduleSlug: string }>();

  const moduleIndex = PESTICIDE_MODULES.findIndex((m) => m.slug === moduleSlug);
  const currentModule = moduleIndex >= 0 ? PESTICIDE_MODULES[moduleIndex] : null;
  const previousModule = moduleIndex > 0 ? PESTICIDE_MODULES[moduleIndex - 1] : null;
  const nextModule =
    moduleIndex >= 0 && moduleIndex < PESTICIDE_MODULES.length - 1
      ? PESTICIDE_MODULES[moduleIndex + 1]
      : null;

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [moduleSlug]);

  if (!currentModule) {
    return (
      <div className="py-16 sm:py-24">
        <div className="max-w-xl mx-auto px-4 sm:px-6 text-center">
          <div className="bg-white rounded-2xl p-8 border border-[#E6E2D8] shadow-sm">
            <h1 className="text-2xl font-bold text-[#1B4D3E] mb-3">
              Advisory Module Not Found
            </h1>
            <p className="text-sm text-[#5A6B63] mb-6 leading-relaxed">
              The pesticide safety module you requested could not be found. Please return to the main advisory list to select one of the six modules.
            </p>
            <Link
              to="/pesticides"
              className="inline-flex items-center gap-2 bg-[#1B4D3E] hover:bg-[#143B30] text-white text-sm font-medium px-5 py-2.5 rounded-xl transition shadow-sm"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to All Modules</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Balance card grid cleanly for 3-item, 4-item, and 5-item modules
  const gridColsClass =
    currentModule.items.length === 4
      ? 'grid-cols-1 md:grid-cols-2'
      : currentModule.items.length === 3
        ? 'grid-cols-1 md:grid-cols-3'
        : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3';

  return (
    <div className="py-10 sm:py-14">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        
        {/* BACK BUTTON */}
        <div>
          <Link
            to="/pesticides"
            className="inline-flex items-center gap-2 bg-white hover:bg-[#FAF8F2] text-[#1B4D3E] border border-[#E6E2D8] hover:border-[#6B8E76] text-xs sm:text-sm font-semibold px-4 py-2.5 rounded-xl transition shadow-sm"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to All Modules</span>
          </Link>
        </div>

        {/* MODULE HEADER CARD */}
        <section className="bg-white rounded-3xl p-6 sm:p-8 lg:p-10 border border-[#E6E2D8] shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4 mb-5">
            <div className="w-12 h-12 rounded-2xl border bg-[#FAF8F2] border-[#E6E2D8] text-[#1B4D3E] flex items-center justify-center shrink-0">
              {getModuleIcon(currentModule.slug, 'w-6 h-6')}
            </div>
            <div>
              <span className="text-xs font-bold tracking-wider uppercase block mb-1 text-[#6B8E76]">
                Module {currentModule.number} of {String(PESTICIDE_MODULES.length).padStart(2, '0')}
              </span>
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-[#1B4D3E] tracking-tight">
                {currentModule.title}
              </h1>
            </div>
          </div>

          <p className="text-sm sm:text-base text-[#5A6B63] leading-relaxed max-w-3xl">
            {currentModule.introduction}
          </p>
        </section>

        {/* INDIVIDUAL INFORMATION CARDS */}
        <section aria-label="Module Guidelines">
          <div className={`grid gap-6 ${gridColsClass}`}>
            {currentModule.items.map((item) => (
              <SafetyCard
                key={item.id}
                icon={getSafetyItemIcon(item.id)}
                title={item.title}
                subtitle={item.subtitle}
                description={item.description}
              />
            ))}
          </div>
        </section>

        {/* IMPORTANT PRECAUTIONS */}
        <section className="bg-white rounded-2xl p-6 sm:p-8 border border-[#E6E2D8] shadow-sm space-y-4">
          <div className="flex items-center gap-2.5">
            <ShieldAlert className="w-5 h-5 text-[#1B4D3E]" />
            <h2 className="text-lg sm:text-xl font-bold text-[#1B4D3E]">
              Important Precautions
            </h2>
          </div>

          <ul className="space-y-2.5 text-sm text-[#192A24]">
            {currentModule.precautions.map((precaution, index) => (
              <li key={index} className="flex items-start gap-3">
                <span className="w-1.5 h-1.5 rounded-full bg-[#1B4D3E] shrink-0 mt-2"></span>
                <span className="leading-relaxed text-[#5A6B63]">{precaution}</span>
              </li>
            ))}
          </ul>

          <div className="pt-3 mt-4 border-t border-stone-100 flex items-start gap-2.5 text-xs text-[#5A6B63] leading-relaxed">
            <Info className="w-4 h-4 text-[#6B8E76] shrink-0 mt-0.5" />
            <span>
              Educational information only. Always follow the specific instructions printed on the official product label and verify regional practices with your local Krishi Vigyan Kendra (KVK) or agricultural extension officer.
            </span>
          </div>
        </section>

        {/* BOTTOM NAVIGATION: BACK + PREV / NEXT MODULE */}
        <section className="pt-4 border-t border-[#E6E2D8] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
          <Link
            to="/pesticides"
            className="inline-flex items-center justify-center gap-2 bg-[#1B4D3E] hover:bg-[#143B30] text-white text-sm font-medium px-5 py-3 rounded-xl transition shadow-sm"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to All Modules</span>
          </Link>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            {previousModule && (
              <Link
                to={`/pesticides/${previousModule.slug}`}
                className="inline-flex items-center justify-center gap-2 bg-white hover:bg-stone-50 text-[#1B4D3E] border border-[#E6E2D8] text-xs sm:text-sm font-medium px-4 py-2.5 rounded-xl transition"
              >
                <ArrowLeft className="w-4 h-4 text-[#6B8E76]" />
                <span>{previousModule.number}. {previousModule.title}</span>
              </Link>
            )}
            {nextModule && (
              <Link
                to={`/pesticides/${nextModule.slug}`}
                className="inline-flex items-center justify-center gap-2 bg-white hover:bg-stone-50 text-[#1B4D3E] border border-[#E6E2D8] text-xs sm:text-sm font-medium px-4 py-2.5 rounded-xl transition"
              >
                <span>{nextModule.number}. {nextModule.title}</span>
                <ArrowRight className="w-4 h-4 text-[#6B8E76]" />
              </Link>
            )}
          </div>
        </section>

      </div>
    </div>
  );
};

export default PesticideModulePage;
