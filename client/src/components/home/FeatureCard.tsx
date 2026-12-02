import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export interface FeatureCardProps {
  id?: string;
  icon: React.ReactNode;
  title: string;
  description: string;
  linkText: string;
  linkTo: string;
}

export const FeatureCard: React.FC<FeatureCardProps> = ({
  id,
  icon,
  title,
  description,
  linkText,
  linkTo,
}) => {
  return (
    <Link
      id={id}
      to={linkTo}
      className="group bg-[#FAF8F2] rounded-2xl p-6 sm:p-7 border border-[#E6E2D8] hover:border-[#6B8E76] hover:bg-white hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4D3E]"
    >
      <div>
        <div className="w-12 h-12 rounded-xl bg-white border border-[#E6E2D8] group-hover:bg-[#1B4D3E] group-hover:border-[#1B4D3E] text-[#1B4D3E] group-hover:text-[#BEF264] flex items-center justify-center mb-5 transition-colors">
          {icon}
        </div>
        <h3 className="text-lg sm:text-xl font-bold text-[#173D32] mb-2.5">
          {title}
        </h3>
        <p className="text-sm text-[#5A6B63] leading-relaxed">{description}</p>
      </div>
      <div className="mt-6 pt-4 border-t border-stone-100 flex items-center justify-between text-xs sm:text-sm font-semibold text-[#1B4D3E] group-hover:text-[#143B30]">
        <span>{linkText}</span>
        <ArrowRight className="w-4 h-4 text-[#6B8E76] group-hover:text-[#1B4D3E] group-hover:translate-x-1 transition-all" />
      </div>
    </Link>
  );
};

export default FeatureCard;
