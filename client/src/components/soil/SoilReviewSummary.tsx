import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  FileText,
  Image as ImageIcon,
  CheckCircle2,
  AlertCircle,
  Loader2,
  RotateCcw,
  Send,
} from 'lucide-react';
import {
  SavedSoilTestRecord,
  SelectedReportFile,
  SoilTestFormValues,
  SoilTestUnitSelections,
} from '../../types/soilTest';
import {
  CORE_SOIL_FIELDS,
  OPTIONAL_SOIL_FIELDS,
  formatFileSize,
} from '../../data/soilTestFields';

interface SoilReviewSummaryProps {
  values: SoilTestFormValues;
  units: SoilTestUnitSelections;
  selectedFile: SelectedReportFile | null;
  isSubmitting: boolean;
  submitError: string | null;
  savedRecord: SavedSoilTestRecord | null;
  onSubmitToServer: () => void;
  onEditDetails: () => void;
  onResetAll: () => void;
}

export const SoilReviewSummary: React.FC<SoilReviewSummaryProps> = ({
  values,
  units,
  selectedFile,
  isSubmitting,
  submitError,
  savedRecord,
  onSubmitToServer,
  onEditDetails,
  onResetAll,
}) => {
  return (
    <section
      aria-labelledby="review-heading"
      className="bg-white rounded-2xl p-6 sm:p-8 border border-[#E6E2D8] shadow-sm space-y-8"
    >
      {/* REVIEW OR SAVED HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#E6E2D8]">
        <div className="flex items-start gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-emerald-50 border border-emerald-200 text-[#1B4D3E] flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs font-bold tracking-wider text-[#6B8E76] uppercase block mb-1">
              {savedRecord ? 'Saved Record' : 'Step 2 • Confirm Details'}
            </span>
            <h2
              id="review-heading"
              className="text-2xl sm:text-3xl font-bold text-[#1B4D3E]"
            >
              {savedRecord ? 'Soil Test Saved' : 'Review Soil Details'}
            </h2>
            <p className="text-sm text-[#5A6B63] mt-1">
              {savedRecord
                ? 'Your soil test values and units have been validated and stored in the database.'
                : 'Confirm that every value and unit below matches your laboratory soil report before saving.'}
            </p>
          </div>
        </div>

        {!savedRecord && (
          <button
            type="button"
            onClick={onEditDetails}
            disabled={isSubmitting}
            className="inline-flex items-center justify-center gap-2 bg-[#FAF8F2] hover:bg-stone-100 text-[#1B4D3E] border border-[#E6E2D8] text-sm font-semibold px-4 py-2.5 rounded-xl transition shrink-0 disabled:opacity-50"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Edit Information</span>
          </button>
        )}
      </div>

      {/* SAVED RECORD CONFIRMATION BANNER */}
      {savedRecord && (
        <div className="rounded-2xl p-5 bg-emerald-50/70 border border-emerald-200 space-y-2">
          <div className="flex items-center gap-2 text-[#1B4D3E] font-bold text-sm sm:text-base">
            <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />
            <span>Soil Test Record Saved Successfully</span>
          </div>
          <p className="text-xs sm:text-sm text-emerald-950 leading-relaxed">
            Record ID:{' '}
            <code className="font-mono font-bold bg-white px-2 py-0.5 rounded border border-emerald-200">
              {savedRecord.id}
            </code>{' '}
            • Saved at {new Date(savedRecord.createdAt).toLocaleString()}
          </p>
          {savedRecord.reportFileName && (
            <p className="text-xs text-emerald-900">
              Attached Report Stored: <strong>{savedRecord.reportFileName}</strong>
            </p>
          )}
        </div>
      )}

      {/* SERVER ERROR BANNER */}
      {submitError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 p-4 rounded-xl bg-red-50 border border-red-200 text-xs sm:text-sm text-red-800"
        >
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
          <div>
            <strong className="block mb-0.5">Could not save soil test record</strong>
            <span>{submitError}</span>
          </div>
        </div>
      )}

      {/* ATTACHED REPORT FILE SUMMARY */}
      <div>
        <h3 className="text-xs font-bold uppercase tracking-wider text-[#6B8E76] mb-3">
          Attached Soil Report
        </h3>
        {selectedFile ? (
          <div className="bg-[#FAF8F2] rounded-xl p-4 border border-[#E6E2D8] flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-white border border-[#E6E2D8] text-[#1B4D3E] flex items-center justify-center shrink-0">
              {selectedFile.extension === 'PDF' ? (
                <FileText className="w-5 h-5" />
              ) : (
                <ImageIcon className="w-5 h-5" />
              )}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-bold text-[#1B4D3E] truncate">
                {selectedFile.name}
              </p>
              <p className="text-xs text-[#5A6B63]">
                {selectedFile.extension} • {formatFileSize(selectedFile.size)}
              </p>
            </div>
          </div>
        ) : (
          <div className="bg-[#FAF8F2] rounded-xl p-4 border border-[#E6E2D8] text-xs sm:text-sm text-[#5A6B63]">
            No soil report file attached (manual entry only).
          </div>
        )}
      </div>

      {/* CORE SOIL VALUES */}
      <div>
        <h3 className="text-xs font-bold uppercase tracking-wider text-[#6B8E76] mb-3">
          Core Soil Properties
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {CORE_SOIL_FIELDS.map((field) => (
            <div
              key={field.key}
              className="bg-[#FAF8F2] rounded-xl p-4 border border-[#E6E2D8]"
            >
              <span className="text-xs font-medium text-[#5A6B63] block mb-1">
                {field.label}
              </span>
              <div className="flex items-baseline gap-1.5">
                <span className="text-lg font-bold text-[#1B4D3E]">
                  {values[field.key].trim()}
                </span>
                <span className="text-xs font-medium text-[#5A6B63]">
                  {units[field.key]}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* OPTIONAL MICRONUTRIENTS */}
      <div>
        <h3 className="text-xs font-bold uppercase tracking-wider text-[#6B8E76] mb-3">
          Optional Micronutrients
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {OPTIONAL_SOIL_FIELDS.map((field) => {
            const val = values[field.key].trim();
            return (
              <div
                key={field.key}
                className="bg-[#FAF8F2] rounded-xl p-4 border border-[#E6E2D8]"
              >
                <span className="text-xs font-medium text-[#5A6B63] block mb-1">
                  {field.label}
                </span>
                {val !== '' ? (
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-lg font-bold text-[#1B4D3E]">
                      {val}
                    </span>
                    <span className="text-xs font-medium text-[#5A6B63]">
                      {units[field.key]}
                    </span>
                  </div>
                ) : (
                  <span className="text-xs italic text-stone-500">
                    Not entered
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* BOTTOM ACTIONS */}
      <div className="pt-4 border-t border-[#E6E2D8] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        {!savedRecord ? (
          <>
            <button
              type="button"
              onClick={onEditDetails}
              disabled={isSubmitting}
              className="inline-flex items-center justify-center gap-2 bg-[#FAF8F2] hover:bg-stone-100 text-[#1B4D3E] border border-[#E6E2D8] text-sm font-medium px-5 py-3 rounded-xl transition disabled:opacity-50"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Edit Values</span>
            </button>

            <button
              type="button"
              onClick={onSubmitToServer}
              disabled={isSubmitting}
              className="inline-flex items-center justify-center gap-2 bg-[#1B4D3E] hover:bg-[#143B30] text-white text-sm sm:text-base font-medium px-6 py-3.5 rounded-xl transition shadow-sm disabled:opacity-60"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Saving Soil Test...</span>
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  <span>Submit Soil Test</span>
                </>
              )}
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={onResetAll}
              className="inline-flex items-center justify-center gap-2 bg-white hover:bg-stone-50 text-[#1B4D3E] border border-[#E6E2D8] text-sm font-medium px-5 py-3 rounded-xl transition"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Enter Another Soil Test</span>
            </button>

            <Link
              to={`/advisory?soilTestId=${encodeURIComponent(savedRecord.id)}`}
              className="inline-flex items-center justify-center gap-2 bg-[#1B4D3E] hover:bg-[#143B30] text-white text-sm sm:text-base font-medium px-6 py-3 rounded-xl transition shadow-sm"
            >
              <span>Use in Get Advisory</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </>
        )}
      </div>
    </section>
  );
};

export default SoilReviewSummary;
