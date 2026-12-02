import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { PesticideModule } from '../../data/pesticideSafetyData';
import { getModuleIcon } from './pesticideIcons';

interface ModuleCardProps {
  module: PesticideModule;
}

export const ModuleCard: React.FC<ModuleCardProps> = ({ module }) => {
  return (
    <Link
      to={`/pesticides/${module.slug}`}
      className="bg-white rounded-2xl p-6 border border-[#E6E2D8] hover:border-[#6B8E76] shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between h-full group"
    >
      <div>
        {/* TOP ROW: MODULE NUMBER & ICON */}
        <div className="flex items-center justify-between mb-5">
          <div className="w-11 h-11 rounded-xl border bg-[#FAF8F2] border-[#E6E2D8] text-[#1B4D3E] flex items-center justify-center">
            {getModuleIcon(module.slug, 'w-5 h-5')}
          </div>

          <span className="text-xs font-bold tracking-wider uppercase px-2.5 py-1 rounded-lg border bg-[#FAF8F2] border-[#E6E2D8] text-[#6B8E76]">
            Module {module.number}
          </span>
        </div>

        {/* TITLE & SHORT DESCRIPTION */}
        <h2 className="text-lg sm:text-xl font-bold text-[#1B4D3E] mb-2 leading-snug">
          {module.title}
        </h2>
        <p className="text-sm text-[#5A6B63] leading-relaxed">
          {module.shortDescription}
        </p>
      </div>

      {/* SUBTLE OPEN INDICATOR */}
      <div className="mt-6 pt-4 border-t border-stone-100 flex items-center justify-between text-xs font-semibold text-[#1B4D3E]">
        <span>Open Module</span>
        <ArrowRight className="w-4 h-4 text-[#6B8E76] group-hover:text-[#1B4D3E] group-hover:translate-x-0.5 transition-transform duration-150" />
      </div>
    </Link>
  );
};

export default ModuleCard;
