import React from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  Info,
  ListChecks,
} from 'lucide-react';
import { EvidenceStatus, RecommendationItem } from '../../types/advisory';

interface RecommendationCardProps {
  item: RecommendationItem;
}

const EVIDENCE_BADGE_MAP: Record<
  EvidenceStatus,
  { label: string; className: string }
> = {
  VERIFIED_SOURCE: {
    label: 'Verified Agricultural Source',
    className: 'bg-emerald-100 text-[#1B4D3E] border-emerald-300',
  },
  GENERAL_GUIDANCE: {
    label: 'General Guidance',
    className: 'bg-sky-50 text-sky-900 border-sky-200',
  },
  NEEDS_LOCAL_VERIFICATION: {
    label: 'Needs Local Lab / KVK Verification',
    className: 'bg-amber-100 text-amber-950 border-amber-300',
  },
};

export const EvidenceStatusBadge: React.FC<{ status: EvidenceStatus }> = ({
  status,
}) => {
  const config = EVIDENCE_BADGE_MAP[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${config.className}`}
    >
      {status === 'VERIFIED_SOURCE' ? (
        <CheckCircle2 className="w-3.5 h-3.5" />
      ) : status === 'NEEDS_LOCAL_VERIFICATION' ? (
        <AlertTriangle className="w-3.5 h-3.5" />
      ) : (
        <Info className="w-3.5 h-3.5" />
      )}
      {config.label}
    </span>
  );
};

export const RecommendationCard: React.FC<RecommendationCardProps> = ({
  item,
}) => {
  return (
    <article className="bg-white rounded-2xl border border-[#1B4D3E]/12 shadow-sm p-5 sm:p-6 flex flex-col gap-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h3 className="text-base sm:text-lg font-bold text-[#192A24] leading-snug">
          {item.title}
        </h3>
        <EvidenceStatusBadge status={item.evidenceStatus} />
      </div>

      <p className="text-sm text-[#192A24]/85 leading-relaxed">
        {item.description}
      </p>

      <div className="rounded-xl bg-[#FAF8F2] border border-[#6B8E76]/25 px-4 py-3 text-xs sm:text-sm text-[#192A24]/85">
        <span className="font-semibold text-[#1B4D3E]">Why this is suggested: </span>
        {item.reason}
      </div>

      {item.actions.length > 0 && (
        <div>
          <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#1B4D3E] mb-2">
            <ListChecks className="w-4 h-4" />
            Practical Steps
          </div>
          <ul className="space-y-1.5 text-sm text-[#192A24]/90 list-disc pl-5">
            {item.actions.map((step, idx) => (
              <li key={`${item.id}-act-${idx}`} className="leading-relaxed">
                {step}
              </li>
            ))}
          </ul>
        </div>
      )}

      {item.limitations.length > 0 && (
        <div className="rounded-xl bg-amber-50/70 border border-amber-200 px-3.5 py-2.5 text-xs text-amber-950 space-y-1">
          {item.limitations.map((limitation, idx) => (
            <p key={`${item.id}-lim-${idx}`}>
              <span className="font-semibold">Caution / Scope: </span>
              {limitation}
            </p>
          ))}
        </div>
      )}

      {item.sourceReferences.length > 0 && (
        <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-[#192A24]/60">Sources:</span>
          {item.sourceReferences.map((source) => (
            <a
              key={`${item.id}-${source.id}`}
              href={source.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-lg bg-slate-100 hover:bg-emerald-50 text-[#1B4D3E] px-2.5 py-1 text-xs font-medium transition-colors"
            >
              {source.organization}
              <ExternalLink className="w-3 h-3" />
            </a>
          ))}
        </div>
      )}
    </article>
  );
};

export default RecommendationCard;
