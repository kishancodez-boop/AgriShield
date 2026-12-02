import React from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Bug,
  CheckCircle2,
  ClipboardCheck,
  ExternalLink,
  Eye,
  FlaskConical,
  Gauge,
  HelpCircle,
  Info,
  Leaf,
  ListChecks,
  ShieldAlert,
  ShieldCheck,
  Sprout,
  Stethoscope,
} from 'lucide-react';
import {
  ConfidenceLevel,
  ImageCategory,
  SavedImageAnalysisRecord,
} from '../../types/imageAnalysis';

interface ImageAnalysisResultsProps {
  record: SavedImageAnalysisRecord;
}

const CATEGORY_LABELS: Record<ImageCategory, string> = {
  CROP_HEALTH: 'Crop Health',
  PEST: 'Pest / Insect',
  DISEASE: 'Plant Disease Symptom',
  NUTRIENT_DEFICIENCY: 'Nutrient Deficiency Indicator',
  CROP_STRESS: 'General Crop Stress',
  PESTICIDE_PRODUCT: 'Pesticide Product / Label',
  OTHER: 'Other Agricultural Condition',
  UNKNOWN: 'Unidentified / Unclear Image',
};

const CONFIDENCE_CONFIG: Record<
  ConfidenceLevel,
  { label: string; className: string }
> = {
  HIGH: {
    label: 'High confidence',
    className: 'bg-emerald-100 text-[#1B4D3E] border-emerald-300',
  },
  MODERATE: {
    label: 'Moderate confidence',
    className: 'bg-sky-50 text-sky-900 border-sky-200',
  },
  LOW: {
    label: 'Low confidence',
    className: 'bg-amber-100 text-amber-950 border-amber-300',
  },
  UNABLE_TO_IDENTIFY: {
    label: 'Unable to identify',
    className: 'bg-red-100 text-red-900 border-red-300',
  },
};

export const ImageAnalysisResults: React.FC<ImageAnalysisResultsProps> = ({
  record,
}) => {
  const res = record.analysisResult;
  const conf = CONFIDENCE_CONFIG[res.confidenceLevel] ?? CONFIDENCE_CONFIG.LOW;
  const isUncertain =
    res.confidenceLevel === 'LOW' ||
    res.confidenceLevel === 'UNABLE_TO_IDENTIFY' ||
    res.imageCategory === 'UNKNOWN';

  return (
    <section
      aria-live="polite"
      className="mt-8 space-y-6"
    >
      {/* SAVED CONFIRMATION HEADER */}
      <div className="bg-white rounded-2xl border-2 border-[#1B4D3E]/25 shadow-sm p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-11 h-11 rounded-xl bg-emerald-100 text-[#1B4D3E] flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-[#192A24]">
              AI Image Analysis Results
            </h2>
            <p className="text-sm text-[#5A6B63] mt-0.5">
              Structured visual observations and safety-verified guidance saved on{' '}
              {new Date(record.createdAt).toLocaleString()}.
            </p>
          </div>
        </div>
        <div className="rounded-xl bg-[#FAF8F2] border border-[#E6E2D8] px-4 py-2 text-xs shrink-0">
          <span className="text-[#5A6B63] block">Analysis ID</span>
          <span className="font-mono font-semibold text-[#1B4D3E] break-all">
            {record.id}
          </span>
        </div>
      </div>

      {/* UNCERTAINTY BANNER WHEN IMAGE IS UNCLEAR / LOW CONFIDENCE */}
      {isUncertain && (
        <div className="rounded-2xl bg-amber-50 border-2 border-amber-300 p-5 flex items-start gap-3 text-sm text-amber-950">
          <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold">Low Visual Certainty — Do Not Rely on Image Alone</p>
            <p className="mt-1 leading-relaxed">
              The uploaded image could not be identified with high certainty or may show overlapping issues. Capture a sharper, well-lit photo showing close-up symptoms (or label text) and consult your local Krishi Vigyan Kendra (KVK).
            </p>
          </div>
        </div>
      )}

      {/* TOP 4 SUMMARY CARDS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 1. IMAGE IDENTIFICATION */}
        <article className="bg-white rounded-2xl border border-[#E6E2D8] shadow-sm p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#1B4D3E]/10 text-[#1B4D3E] flex items-center justify-center shrink-0">
                <Bug className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-[#173D32]">
                1. Image Identification
              </h3>
            </div>
            <span className="inline-flex items-center rounded-full bg-[#FAF8F2] border border-[#6B8E76]/35 px-3 py-1 text-xs font-semibold text-[#1B4D3E]">
              {CATEGORY_LABELS[res.imageCategory] || res.imageCategory}
            </span>
          </div>

          <div className="space-y-2 text-sm">
            <div>
              <span className="text-xs text-[#5A6B63] block">Primary Identification</span>
              <p className="text-base font-bold text-[#192A24] mt-0.5">
                {res.identification}
              </p>
              {res.scientificName && (
                <p className="text-xs italic text-[#5A6B63] mt-0.5">
                  Scientific name: {res.scientificName}
                </p>
              )}
            </div>

            <div className="pt-2 border-t border-stone-100">
              <span className="text-xs text-[#5A6B63] block">Crop Context</span>
              <p className="font-semibold text-[#192A24] mt-0.5">
                {res.cropName || 'Not reliably identifiable from this photo'}
              </p>
            </div>
          </div>
        </article>

        {/* 2. POSSIBLE CROP PROBLEM */}
        <article className="bg-white rounded-2xl border border-[#E6E2D8] shadow-sm p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#1B4D3E]/10 text-[#1B4D3E] flex items-center justify-center shrink-0">
                <Stethoscope className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-[#173D32]">
                2. Possible Crop Problem
              </h3>
            </div>
            <span className="inline-flex items-center rounded-full bg-amber-50 border border-amber-200 px-3 py-1 text-xs font-semibold text-amber-900">
              Possible Hypothesis Only
            </span>
          </div>

          <p className="text-sm sm:text-base font-semibold text-[#192A24] leading-relaxed">
            {res.possibleIssue}
          </p>

          <p className="text-xs text-[#5A6B63] rounded-xl bg-[#FAF8F2] border border-[#E6E2D8] px-3.5 py-2.5">
            Visual appearance alone cannot confirm a plant pathology, pest species, or nutrient diagnosis without field verification.
          </p>
        </article>

        {/* 3. VISIBLE SYMPTOMS */}
        <article className="bg-white rounded-2xl border border-[#E6E2D8] shadow-sm p-6 space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#1B4D3E]/10 text-[#1B4D3E] flex items-center justify-center shrink-0">
              <Eye className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-[#173D32]">
              3. Visible Symptoms
            </h3>
          </div>

          <ul className="space-y-2 text-sm text-[#192A24]/90 list-disc pl-5">
            {res.visibleSymptoms.map((symptom, idx) => (
              <li key={`sym-${idx}`} className="leading-relaxed">
                {symptom}
              </li>
            ))}
          </ul>
        </article>

        {/* 4. AI CONFIDENCE */}
        <article className="bg-white rounded-2xl border border-[#E6E2D8] shadow-sm p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#1B4D3E]/10 text-[#1B4D3E] flex items-center justify-center shrink-0">
                <Gauge className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-[#173D32]">4. AI Confidence</h3>
            </div>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${conf.className}`}
            >
              {conf.label}
            </span>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold text-[#5A6B63]">
              <span>Relative Visual Clarity Indicator</span>
              <span>{res.confidenceScore} / 100</span>
            </div>
            <div className="w-full h-2.5 rounded-full bg-[#FAF8F2] border border-[#E6E2D8] overflow-hidden">
              <div
                className="h-full bg-[#1B4D3E] rounded-full transition-all"
                style={{ width: `${Math.min(100, Math.max(0, res.confidenceScore))}%` }}
              />
            </div>
          </div>

          <div className="rounded-xl bg-[#FAF8F2] border border-[#E6E2D8] px-3.5 py-2.5 text-xs text-[#5A6B63] flex items-start gap-2">
            <Info className="w-4 h-4 text-[#6B8E76] shrink-0 mt-0.5" />
            <span>
              This numeric score is a non-calibrated visual indicator only—not a scientific or laboratory probability.
            </span>
          </div>
        </article>
      </div>

      {/* 5. EXPLANATION */}
      <article className="bg-white rounded-2xl border border-[#E6E2D8] shadow-sm p-6 space-y-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[#1B4D3E]/10 text-[#1B4D3E] flex items-center justify-center shrink-0">
            <Sprout className="w-5 h-5" />
          </div>
          <h3 className="text-lg font-bold text-[#173D32]">5. Explanation</h3>
        </div>
        <p className="text-sm sm:text-base text-[#192A24]/90 leading-relaxed">
          {res.explanation}
        </p>
      </article>

      {/* 6. RECOMMENDED ACTIONS */}
      <article className="bg-white rounded-2xl border border-[#E6E2D8] shadow-sm p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#1B4D3E]/10 text-[#1B4D3E] flex items-center justify-center shrink-0">
              <ListChecks className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-[#173D32]">
              6. Recommended Actions (IPM-First)
            </h3>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              to="/advisory"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#1B4D3E] hover:bg-[#143B30] text-white px-3.5 py-2 text-xs font-semibold transition-colors"
            >
              <ClipboardCheck className="w-3.5 h-3.5" />
              Open Get Advisory
            </Link>
            <Link
              to="/soil-test"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#1B4D3E] text-[#1B4D3E] hover:bg-[#FAF8F2] px-3.5 py-2 text-xs font-semibold transition-colors"
            >
              <FlaskConical className="w-3.5 h-3.5" />
              Check Soil Test
            </Link>
          </div>
        </div>

        <ul className="space-y-2 text-sm text-[#192A24]/90 list-disc pl-5">
          {res.recommendedActions.map((act, idx) => (
            <li key={`act-${idx}`} className="leading-relaxed">
              {act}
            </li>
          ))}
        </ul>
      </article>

      {/* 7. ORGANIC ALTERNATIVES */}
      <article className="bg-white rounded-2xl border border-[#E6E2D8] shadow-sm p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#1B4D3E]/10 text-[#1B4D3E] flex items-center justify-center shrink-0">
              <Leaf className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-[#173D32]">
              7. Organic Alternatives
            </h3>
          </div>
          <Link
            to="/organic"
            className="text-xs font-semibold text-[#1B4D3E] hover:underline"
          >
            Explore Full Organic Farming Guide →
          </Link>
        </div>

        <div className="rounded-xl bg-amber-50 border border-amber-200 p-3.5 text-xs sm:text-sm text-amber-950">
          {res.organicAlternatives.distinctionNote}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="rounded-xl bg-[#FAF8F2] border border-[#E6E2D8] p-4 space-y-2.5">
            <h4 className="text-sm font-bold text-[#1B4D3E]">
              A. Soil Fertility &amp; Organic Matter Support
            </h4>
            {res.organicAlternatives.soilFertilitySupport.length > 0 ? (
              <ul className="space-y-1.5 text-xs sm:text-sm text-[#192A24]/90 list-disc pl-5">
                {res.organicAlternatives.soilFertilitySupport.map((item, idx) => (
                  <li key={`org-fert-${idx}`}>{item}</li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-[#5A6B63]">
                No soil-fertility amendment inferred directly from this photo; submit a laboratory soil test on /soil-test to check Organic Carbon and pH.
              </p>
            )}
          </div>

          <div className="rounded-xl bg-[#FAF8F2] border border-[#E6E2D8] p-4 space-y-2.5">
            <h4 className="text-sm font-bold text-[#1B4D3E]">
              B. Non-Chemical &amp; Biological Pest Controls
            </h4>
            {res.organicAlternatives.nonChemicalPestControls.length > 0 ? (
              <ul className="space-y-1.5 text-xs sm:text-sm text-[#192A24]/90 list-disc pl-5">
                {res.organicAlternatives.nonChemicalPestControls.map((item, idx) => (
                  <li key={`org-pest-${idx}`}>{item}</li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-[#5A6B63]">
                Prioritize field scouting traps, sanitation of damaged shoots/fruits, and conservation of beneficial predators.
              </p>
            )}
          </div>
        </div>
      </article>

      {/* 8. PESTICIDE SAFETY GUIDANCE */}
      <article className="bg-white rounded-2xl border border-[#E6E2D8] shadow-sm p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#1B4D3E]/10 text-[#1B4D3E] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-[#173D32]">
              8. Pesticide Safety Guidance
            </h3>
          </div>
          <Link
            to="/pesticides"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#1B4D3E] hover:bg-[#143B30] text-white px-3.5 py-2 text-xs font-semibold transition-colors"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            Open Safety Modules
          </Link>
        </div>

        <div className="rounded-xl bg-red-50 border-2 border-red-200 p-4 flex items-start gap-3 text-sm text-red-950">
          <ShieldAlert className="w-5 h-5 text-red-700 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold">Official Pesticide Label Verification Status</p>
            <p className="mt-1 leading-relaxed">
              {res.pesticideGuidance.mandatoryNotice}
            </p>
          </div>
        </div>

        <p className="text-xs sm:text-sm text-[#192A24]/85 bg-emerald-50/70 border border-emerald-200 rounded-xl p-3.5">
          {res.pesticideGuidance.ipmPriorityNote}
        </p>

        {res.pesticideGuidance.labelObservations.length > 0 && (
          <div className="rounded-xl bg-[#FAF8F2] border border-[#E6E2D8] p-4 space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#1B4D3E]">
              Observed Container / Label Notes
            </h4>
            <ul className="space-y-1 text-xs sm:text-sm text-[#192A24]/90 list-disc pl-5">
              {res.pesticideGuidance.labelObservations.map((note, idx) => (
                <li key={`lbl-${idx}`}>{note}</li>
              ))}
            </ul>
          </div>
        )}

        <div className="space-y-2">
          <h4 className="text-xs font-bold uppercase tracking-wider text-[#5A6B63]">
            Safety Precautions
          </h4>
          <ul className="space-y-1.5 text-xs sm:text-sm text-[#192A24]/90 list-disc pl-5">
            {res.safetyPrecautions.map((prec, idx) => (
              <li key={`prec-${idx}`}>{prec}</li>
            ))}
          </ul>
        </div>
      </article>

      {/* 9. WHEN TO CONSULT AN EXPERT */}
      <article className="bg-white rounded-2xl border border-[#E6E2D8] shadow-sm p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#1B4D3E]/10 text-[#1B4D3E] flex items-center justify-center shrink-0">
              <HelpCircle className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-[#173D32]">
              9. When to Consult an Expert
            </h3>
          </div>
          <span
            className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-bold ${
              res.expertConsultationRequired
                ? 'bg-amber-100 text-amber-950 border-amber-300'
                : 'bg-emerald-100 text-[#1B4D3E] border-emerald-300'
            }`}
          >
            {res.expertConsultationRequired
              ? 'Local KVK / Expert Verification Recommended'
              : 'Field Confirmation Still Advised'}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-xl bg-[#FAF8F2] border border-[#E6E2D8] p-4 space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#1B4D3E]">
              Additional Information Needed
            </h4>
            <ul className="space-y-1 text-xs sm:text-sm text-[#192A24]/90 list-disc pl-5">
              {res.additionalInformationNeeded.map((info, idx) => (
                <li key={`add-${idx}`}>{info}</li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl bg-amber-50/70 border border-amber-200 p-4 space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-amber-950">
              Analysis Scope &amp; Limitations
            </h4>
            <ul className="space-y-1 text-xs sm:text-sm text-amber-950 list-disc pl-5">
              {res.limitations.map((lim, idx) => (
                <li key={`lim-${idx}`}>{lim}</li>
              ))}
            </ul>
          </div>
        </div>

        {res.sources.length > 0 && (
          <div className="pt-3 border-t border-stone-100 flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-[#5A6B63]">
              Official References:
            </span>
            {res.sources.map((src) => (
              <a
                key={src.id}
                href={src.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-lg bg-[#FAF8F2] border border-[#E6E2D8] hover:border-[#6B8E76] text-[#1B4D3E] px-2.5 py-1 text-xs font-medium transition-colors"
              >
                <span>{src.organization}</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            ))}
          </div>
        )}
      </article>
    </section>
  );
};

export default ImageAnalysisResults;
