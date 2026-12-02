import React from 'react';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
} from 'lucide-react';
import {
  ModuleCollapsedSummary,
  ModuleStatusTone,
} from './advisoryModuleMappers';

interface AccordionModuleCardProps {
  summary: ModuleCollapsedSummary;
  icon: React.ReactNode;
  isExpanded: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}

const STATUS_BADGE_CLASSES: Record<
  ModuleStatusTone,
  { badge: string; border: string; headerBg: string; headlineText: string }
> = {
  green: {
    badge: 'bg-emerald-100 text-[#1B4D3E] border-emerald-300',
    border: 'border-[#1B4D3E]/15',
    headerBg: 'bg-white hover:bg-[#FAF8F2]/80',
    headlineText: 'text-[#1B4D3E]',
  },
  amber: {
    badge: 'bg-amber-100 text-amber-950 border-amber-300',
    border: 'border-amber-300/80',
    headerBg: 'bg-white hover:bg-amber-50/40',
    headlineText: 'text-amber-950',
  },
  red: {
    badge: 'bg-red-100 text-red-900 border-red-300',
    border: 'border-red-300',
    headerBg: 'bg-red-50/30 hover:bg-red-50/60',
    headlineText: 'text-red-900',
  },
};

export const AccordionModuleCard: React.FC<AccordionModuleCardProps> = ({
  summary,
  icon,
  isExpanded,
  onToggle,
  children,
}) => {
  const styles = STATUS_BADGE_CLASSES[summary.statusTone];
  const buttonId = `advisory-module-btn-${summary.id}`;
  const panelId = `advisory-module-panel-${summary.id}`;

  return (
    <section
      aria-labelledby={buttonId}
      className={`bg-white rounded-2xl border shadow-sm transition-colors overflow-hidden ${styles.border}`}
    >
      <button
        id={buttonId}
        type="button"
        aria-expanded={isExpanded}
        aria-controls={panelId}
        onClick={onToggle}
        className={`w-full text-left p-5 sm:p-6 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#1B4D3E] ${styles.headerBg}`}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3.5 min-w-0 flex-1">
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-[#1B4D3E] text-white flex items-center justify-center shrink-0 mt-0.5">
              {icon}
            </div>

            <div className="min-w-0 flex-1 space-y-2.5">
              {/* Top row: module number + title + status indicator */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2 min-w-0">
                  <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-[#FAF8F2] border border-[#6B8E76]/35 text-xs font-bold text-[#1B4D3E]">
                    Module {summary.number}
                  </span>
                  <h3 className="text-lg sm:text-xl font-bold text-[#192A24] break-words">
                    {summary.title}
                  </h3>
                </div>

                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold shrink-0 ${styles.badge}`}
                >
                  {summary.statusTone === 'green' ? (
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  ) : summary.statusTone === 'red' ? (
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  ) : (
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                  )}
                  <span>{summary.statusLabel}</span>
                </span>
              </div>

              {/* Main finding visible immediately when collapsed */}
              <p
                className={`text-sm sm:text-base font-semibold leading-snug break-words ${styles.headlineText}`}
              >
                {summary.headlineFinding}
              </p>

              {/* Short explanation */}
              <p className="text-sm text-[#5A6B63] leading-relaxed break-words">
                {summary.shortExplanation}
              </p>

              {/* Structured data-driven key highlights visible immediately */}
              {summary.highlights.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                  {summary.highlights.map((hl) => (
                    <div
                      key={`${summary.id}-${hl.label}`}
                      className="rounded-xl bg-[#FAF8F2] border border-[#6B8E76]/25 px-3 py-2 min-w-0"
                    >
                      <span className="text-[11px] font-semibold uppercase tracking-wide text-[#5A6B63] block">
                        {hl.label}
                      </span>
                      <span className="text-xs sm:text-sm font-medium text-[#192A24] break-words">
                        {hl.value}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {/* Warning or caution always visible when collapsed */}
              {summary.warningText && (
                <div
                  className={`rounded-xl px-3.5 py-2 text-xs leading-relaxed border break-words ${
                    summary.statusTone === 'red'
                      ? 'bg-red-50 border-red-200 text-red-900'
                      : 'bg-amber-50 border-amber-200 text-amber-950'
                  }`}
                >
                  <span className="font-semibold">Key Note: </span>
                  {summary.warningText}
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-col items-center gap-1 shrink-0 pt-1">
            <span
              aria-hidden="true"
              className={`w-9 h-9 rounded-full border flex items-center justify-center transition-all duration-300 ${
                isExpanded
                  ? 'rotate-180 bg-[#1B4D3E] border-[#1B4D3E] text-white'
                  : 'bg-[#FAF8F2] border-[#6B8E76]/35 text-[#1B4D3E]'
              }`}
            >
              <ChevronDown className="w-5 h-5" />
            </span>
            <span className="text-[11px] font-semibold text-[#5A6B63] hidden sm:block">
              {isExpanded ? 'Hide' : 'Details'}
            </span>
          </div>
        </div>
      </button>

      {/* Smooth expandable detailed panel */}
      <div
        id={panelId}
        role="region"
        aria-labelledby={buttonId}
        className={`grid transition-[grid-template-rows] duration-300 ease-in-out ${
          isExpanded ? 'grid-rows-[1fr] visible' : 'grid-rows-[0fr] invisible'
        }`}
      >
        <div className="overflow-hidden min-h-0">
          <div className="border-t border-[#E6E2D8] bg-[#FAF8F2]/55 p-5 sm:p-6 space-y-5">
            {children}
          </div>
        </div>
      </div>
    </section>
  );
};

export default AccordionModuleCard;
