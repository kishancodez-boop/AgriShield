import React from 'react';

interface SafetyCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  subtitle?: string;
}

export const SafetyCard: React.FC<SafetyCardProps> = ({
  icon,
  title,
  description,
  subtitle,
}) => {
  return (
    <div className="bg-white rounded-2xl p-6 border border-[#E6E2D8] shadow-sm flex flex-col justify-between h-full">
      <div>
        <div className="w-11 h-11 rounded-xl bg-[#FAF8F2] border border-[#E6E2D8] text-[#1B4D3E] flex items-center justify-center mb-4">
          {icon}
        </div>
        <h3 className="text-lg font-bold text-[#1B4D3E] mb-1.5 leading-snug">
          {title}
        </h3>
        {subtitle && (
          <p className="text-xs font-semibold text-[#6B8E76] mb-2">{subtitle}</p>
        )}
        <p className="text-sm text-[#5A6B63] leading-relaxed">{description}</p>
      </div>
    </div>
  );
};

export default SafetyCard;
