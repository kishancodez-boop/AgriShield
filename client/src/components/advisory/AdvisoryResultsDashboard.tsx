import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  BookOpen,
  Bug,
  CheckCircle2,
  ExternalLink,
  FlaskConical,
  Leaf,
  ShieldAlert,
  ShieldCheck,
  Sprout,
} from 'lucide-react';
import { SavedAdvisoryRecord } from '../../types/advisory';
import AccordionModuleCard from './AccordionModuleCard';
import RecommendationCard, { EvidenceStatusBadge } from './RecommendationCard';
import {
  AdvisoryModuleKey,
  mapCropPestContextSummary,
  mapOrganicRecommendationsSummary,
  mapPesticideGuidanceSummary,
  mapPestManagementSummary,
  mapSafetyPrecautionsSummary,
  mapSoilHealthSummary,
  splitPesticideAndSafetyItems,
} from './advisoryModuleMappers';

interface AdvisoryResultsDashboardProps {
  advisory: SavedAdvisoryRecord;
}

export const AdvisoryResultsDashboard: React.FC<AdvisoryResultsDashboardProps> = ({
  advisory,
}) => {
  // All six modules must start collapsed; only one module can remain expanded at a time.
  const [expandedModule, setExpandedModule] =
    useState<AdvisoryModuleKey | null>(null);

  useEffect(() => {
    setExpandedModule(null);
  }, [advisory.id]);

  const data = advisory.recommendationData;
  const {
    soilAnalysis,
    cropPestAssessment,
    organicRecommendations,
    pestManagement,
    pesticideGuidance,
    sources,
  } = data;

  const toggleModule = (moduleKey: AdvisoryModuleKey) => {
    setExpandedModule((prev) => (prev === moduleKey ? null : moduleKey));
  };

  const { guidanceItems, safetyItems } = useMemo(
    () => splitPesticideAndSafetyItems(pesticideGuidance.recommendations),
    [pesticideGuidance.recommendations]
  );

  const soilSummary = useMemo(() => mapSoilHealthSummary(data), [data]);
  const cropPestSummary = useMemo(() => mapCropPestContextSummary(data), [data]);
  const organicSummary = useMemo(
    () => mapOrganicRecommendationsSummary(data),
    [data]
  );
  const pestMgmtSummary = useMemo(() => mapPestManagementSummary(data), [data]);
  const pesticideSummary = useMemo(
    () => mapPesticideGuidanceSummary(data),
    [data]
  );
  const safetySummary = useMemo(() => mapSafetyPrecautionsSummary(data), [data]);

  return (
    <section aria-live="polite" className="mt-10 space-y-6">
      {/* Saved Advisory Confirmation Banner */}
      <div className="bg-white rounded-2xl border-2 border-[#1B4D3E]/25 shadow-sm p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-start gap-3 min-w-0">
            <div className="w-11 h-11 rounded-xl bg-emerald-100 text-[#1B4D3E] flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-xl sm:text-2xl font-bold text-[#192A24]">
                  AgriShield Advisory Results
                </h2>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FAF8F2] border border-[#6B8E76]/35 px-2.5 py-0.5 text-xs font-semibold text-[#1B4D3E]">
                  <span className="w-2 h-2 rounded-full bg-[#84CC16]" />6 Modules
                </span>
              </div>
              <p className="text-sm text-[#5A6B63] mt-1">
                Key findings and warnings appear below. Click any module card to view full details, actions, and cautions.
              </p>
            </div>
          </div>

          <div className="rounded-xl bg-[#FAF8F2] border border-[#6B8E76]/30 px-4 py-2.5 text-xs shrink-0">
            <span className="text-[#5A6B63] block">Advisory ID</span>
            <span className="font-mono font-semibold text-[#1B4D3E] break-all">
              {advisory.id}
            </span>
          </div>
        </div>
      </div>

      {/* Six Expandable Accordion Modules */}
      <div className="space-y-4">
        {/* MODULE 1 — Soil Health Assessment */}
        <AccordionModuleCard
          summary={soilSummary}
          icon={<FlaskConical className="w-5 h-5" />}
          isExpanded={expandedModule === 'soil-health'}
          onToggle={() => toggleModule('soil-health')}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm text-[#192A24]/85">{soilAnalysis.overallNote}</p>
            {soilAnalysis.soilTestId && (
              <span className="text-xs font-mono bg-white text-[#1B4D3E] border border-[#6B8E76]/30 px-3 py-1 rounded-full">
                Soil Test ID: {soilAnalysis.soilTestId}
              </span>
            )}
          </div>

          {soilAnalysis.hasSoilTest && soilAnalysis.measuredSummary.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {soilAnalysis.measuredSummary.map((item) => (
                <div
                  key={item.parameter}
                  className="rounded-xl bg-white border border-[#6B8E76]/25 p-4 flex flex-col justify-between gap-2"
                >
                  <div>
                    <span className="text-xs font-semibold uppercase tracking-wide text-[#5A6B63]">
                      {item.parameter}
                    </span>
                    <div className="text-lg font-bold text-[#192A24] mt-1">
                      {item.value}{' '}
                      <span className="text-xs font-medium text-[#5A6B63]">
                        {item.unit}
                      </span>
                    </div>
                    <p className="text-xs text-[#192A24]/80 mt-1.5 leading-relaxed">
                      {item.interpretation}
                    </p>
                  </div>
                  <div className="pt-1">
                    <EvidenceStatusBadge status={item.evidenceStatus} />
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="space-y-4">
            {soilAnalysis.recommendations.map((rec) => (
              <RecommendationCard key={rec.id} item={rec} />
            ))}
          </div>
        </AccordionModuleCard>

        {/* MODULE 2 — Crop & Pest Context Assessment */}
        <AccordionModuleCard
          summary={cropPestSummary}
          icon={<Sprout className="w-5 h-5" />}
          isExpanded={expandedModule === 'crop-pest-context'}
          onToggle={() => toggleModule('crop-pest-context')}
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 text-sm">
            <div className="rounded-xl bg-white p-3.5 border border-[#6B8E76]/25">
              <span className="text-xs text-[#5A6B63] block">Crop</span>
              <span className="font-semibold text-[#192A24]">
                {cropPestAssessment.cropName || 'Not available'}
              </span>
              {cropPestAssessment.cropScientificName && (
                <span className="block text-xs italic text-[#5A6B63]">
                  {cropPestAssessment.cropScientificName}
                </span>
              )}
            </div>
            <div className="rounded-xl bg-white p-3.5 border border-[#6B8E76]/25">
              <span className="text-xs text-[#5A6B63] block">Growth Stage</span>
              <span className="font-semibold text-[#192A24]">
                {cropPestAssessment.growthStageLabel || 'Not available'}
              </span>
            </div>
            <div className="rounded-xl bg-white p-3.5 border border-[#6B8E76]/25">
              <span className="text-xs text-[#5A6B63] block">Suspected Pest</span>
              <span className="font-semibold text-[#192A24]">
                {cropPestAssessment.pestName || 'Not identified / symptom-only'}
              </span>
              {cropPestAssessment.pestScientificName && (
                <span className="block text-xs italic text-[#5A6B63]">
                  {cropPestAssessment.pestScientificName}
                </span>
              )}
            </div>
            <div className="rounded-xl bg-white p-3.5 border border-[#6B8E76]/25">
              <span className="text-xs text-[#5A6B63] block">Reported Severity</span>
              <span className="font-semibold text-[#192A24] capitalize">
                {cropPestAssessment.severity || 'Not available'}
              </span>
            </div>
          </div>

          <div
            className={`rounded-xl border p-4 text-sm flex items-start gap-3 ${
              cropPestAssessment.consistency.isConsistent
                ? 'bg-emerald-50/70 border-emerald-200 text-[#192A24]'
                : 'bg-red-50 border-red-300 text-red-950'
            }`}
          >
            {cropPestAssessment.consistency.isConsistent ? (
              <CheckCircle2 className="w-5 h-5 text-[#1B4D3E] shrink-0 mt-0.5" />
            ) : (
              <AlertTriangle className="w-5 h-5 text-red-700 shrink-0 mt-0.5" />
            )}
            <div className="space-y-1 min-w-0">
              <div className="font-bold">
                Backend Consistency Status:{' '}
                {cropPestAssessment.consistency.status.replace(/_/g, ' ')}
              </div>
              <p className="leading-relaxed">
                {cropPestAssessment.consistency.explanation}
              </p>
              {cropPestAssessment.consistency.expectedCropForPest && (
                <p className="text-xs font-medium pt-1">
                  Documented primary crop for this pest in AgriShield:{' '}
                  {cropPestAssessment.consistency.expectedCropForPest}
                </p>
              )}
            </div>
          </div>

          <div className="rounded-xl bg-white border border-[#6B8E76]/25 p-4 text-sm space-y-1.5">
            <span className="text-xs font-semibold uppercase tracking-wide text-[#5A6B63] block">
              Recorded Field Symptoms
            </span>
            <p className="text-[#192A24] leading-relaxed break-words">
              {cropPestAssessment.symptomsProvided || 'Not available'}
            </p>
          </div>

          <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 text-xs sm:text-sm text-amber-950">
            <span className="font-semibold">
              Verification &amp; KVK Guidance:{' '}
            </span>
            {cropPestAssessment.diagnosisDisclaimer}
          </div>
        </AccordionModuleCard>

        {/* MODULE 3 — Organic Farming Recommendations */}
        <AccordionModuleCard
          summary={organicSummary}
          icon={<BookOpen className="w-5 h-5" />}
          isExpanded={expandedModule === 'organic-farming'}
          onToggle={() => toggleModule('organic-farming')}
        >
          <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 text-xs sm:text-sm text-amber-950">
            {organicRecommendations.distinctionNote}
          </div>

          <div className="space-y-4">
            <h4 className="text-base font-bold text-[#1B4D3E]">
              A. Soil Fertility &amp; Organic Matter Practices
            </h4>
            <div className="grid grid-cols-1 gap-4">
              {organicRecommendations.soilFertilityPractices.map((rec) => (
                <RecommendationCard key={rec.id} item={rec} />
              ))}
            </div>
          </div>

          <div className="space-y-4 pt-2">
            <h4 className="text-base font-bold text-[#1B4D3E]">
              B. Non-Chemical &amp; Biological Pest Management Alternatives
            </h4>
            <div className="grid grid-cols-1 gap-4">
              {organicRecommendations.nonChemicalPestPractices.map((rec) => (
                <RecommendationCard key={rec.id} item={rec} />
              ))}
            </div>
          </div>
        </AccordionModuleCard>

        {/* MODULE 4 — Pest Management Recommendations */}
        <AccordionModuleCard
          summary={pestMgmtSummary}
          icon={<Bug className="w-5 h-5" />}
          isExpanded={expandedModule === 'pest-management'}
          onToggle={() => toggleModule('pest-management')}
        >
          <div className="grid grid-cols-1 gap-4">
            {pestManagement.map((rec) => (
              <RecommendationCard key={rec.id} item={rec} />
            ))}
          </div>
        </AccordionModuleCard>

        {/* MODULE 5 — Pesticide Usage Guidance */}
        <AccordionModuleCard
          summary={pesticideSummary}
          icon={<ShieldAlert className="w-5 h-5" />}
          isExpanded={expandedModule === 'pesticide-guidance'}
          onToggle={() => toggleModule('pesticide-guidance')}
        >
          <div className="rounded-xl bg-emerald-50/70 border border-emerald-200 p-4 text-xs sm:text-sm text-[#192A24]">
            {pesticideGuidance.ipmFirstStatement}
          </div>

          {!pesticideGuidance.verifiedLabelAvailable && (
            <div className="rounded-xl bg-red-50 border-2 border-red-200 p-4 flex items-start gap-3 text-sm text-red-950">
              <ShieldAlert className="w-5 h-5 text-red-700 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">Official Pesticide Label Verification Status</p>
                <p className="mt-1 leading-relaxed">
                  {pesticideGuidance.mandatoryFallbackMessage}
                </p>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 gap-4">
            {guidanceItems.map((rec) => (
              <RecommendationCard key={rec.id} item={rec} />
            ))}
          </div>
        </AccordionModuleCard>

        {/* MODULE 6 — Safety & Environmental Precautions */}
        <AccordionModuleCard
          summary={safetySummary}
          icon={<ShieldCheck className="w-5 h-5" />}
          isExpanded={expandedModule === 'safety-environment'}
          onToggle={() => toggleModule('safety-environment')}
        >
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-white border border-[#6B8E76]/25 p-4">
            <p className="text-xs sm:text-sm text-[#192A24]/85">
              Review all six dedicated AgriShield safety guides covering PPE, label reading, weather checks, storage, disposal, and environmental protection.
            </p>
            <Link
              to="/pesticides"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#1B4D3E] hover:bg-[#153d31] text-white px-4 py-2 text-xs sm:text-sm font-semibold transition-colors shrink-0"
            >
              <ShieldCheck className="w-4 h-4" />
              Open Full Safety Modules
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-4">
            {safetyItems.length > 0 ? (
              safetyItems.map((rec) => <RecommendationCard key={rec.id} item={rec} />)
            ) : (
              <div className="rounded-xl bg-white border border-slate-200 p-4 text-sm text-[#5A6B63]">
                Specific safety checklist details are not available in this response. Consult our Pesticide Safety modules above and read the official container label before any application.
              </div>
            )}
          </div>
        </AccordionModuleCard>
      </div>

      {/* Credible Sources & References Footer */}
      <div className="bg-white rounded-2xl border border-[#1B4D3E]/12 shadow-sm p-6 sm:p-8 space-y-4">
        <div className="flex items-center gap-2.5">
          <Leaf className="w-5 h-5 text-[#1B4D3E]" />
          <h3 className="text-lg sm:text-xl font-bold text-[#192A24]">
            Agricultural Sources &amp; Official References
          </h3>
        </div>
        <p className="text-sm text-[#5A6B63]">
          Credible Indian agricultural institutions and statutory portals referenced across these six advisory modules.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {sources.map((src) => (
            <a
              key={src.id}
              href={src.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group rounded-xl border border-slate-200 hover:border-[#1B4D3E]/50 bg-[#FAF8F2]/60 hover:bg-emerald-50/40 p-4 transition-colors flex flex-col justify-between gap-2"
            >
              <div>
                <div className="text-xs font-semibold text-[#1B4D3E]">
                  {src.organization}
                </div>
                <div className="text-sm font-bold text-[#192A24] group-hover:text-[#1B4D3E] mt-1">
                  {src.title}
                </div>
                <p className="text-xs text-[#5A6B63] mt-1.5 leading-relaxed">
                  {src.note}
                </p>
              </div>
              <div className="inline-flex items-center gap-1 text-xs font-semibold text-[#1B4D3E] pt-1">
                Visit official reference <ExternalLink className="w-3.5 h-3.5" />
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
};

export default AdvisoryResultsDashboard;
