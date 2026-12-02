import React from 'react';
import { OrganicPractice } from '../../data/organicData';

interface OrganicPracticeCardProps {
  practice: OrganicPractice;
  icon: React.ReactNode;
}

export const OrganicPracticeCard: React.FC<OrganicPracticeCardProps> = ({
  practice,
  icon,
}) => {
  return (
    <article className="bg-white rounded-2xl p-6 border border-[#E6E2D8] hover:border-[#6B8E76] hover:shadow-md transition-all duration-200 flex flex-col justify-between h-full">
      <div>
        <div className="w-11 h-11 rounded-xl bg-[#FAF8F2] border border-[#E6E2D8] text-[#1B4D3E] flex items-center justify-center mb-4">
          {icon}
        </div>
        <h3 className="text-lg sm:text-xl font-bold text-[#1B4D3E] mb-2 leading-snug">
          {practice.title}
        </h3>
        <p className="text-sm text-[#5A6B63] leading-relaxed">
          {practice.description}
        </p>
      </div>

      <div className="mt-5 pt-4 border-t border-stone-100">
        <span className="text-xs font-semibold text-[#6B8E76] block mb-0.5">
          How it helps
        </span>
        <p className="text-xs text-[#192A24] leading-relaxed">
          {practice.keyBenefit}
        </p>
      </div>
    </article>
  );
};

export default OrganicPracticeCard;
