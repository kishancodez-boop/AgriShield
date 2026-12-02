import React from 'react';
import { AlertCircle, ArrowRight, RotateCcw } from 'lucide-react';
import {
  SoilFieldConfig,
  SoilFieldKey,
  SoilTestFormValues,
  SoilTestUnitErrors,
  SoilTestUnitSelections,
  SoilTestValueErrors,
} from '../../types/soilTest';
import {
  CORE_SOIL_FIELDS,
  OPTIONAL_SOIL_FIELDS,
} from '../../data/soilTestFields';

interface SoilValuesFormProps {
  values: SoilTestFormValues;
  units: SoilTestUnitSelections;
  valueErrors: SoilTestValueErrors;
  unitErrors: SoilTestUnitErrors;
  showValidationSummary: boolean;
  onChangeField: (key: SoilFieldKey, value: string) => void;
  onChangeUnit: (key: SoilFieldKey, unit: string) => void;
  onReviewSubmit: (e: React.FormEvent) => void;
  onClearValues: () => void;
}

export const SoilValuesForm: React.FC<SoilValuesFormProps> = ({
  values,
  units,
  valueErrors,
  unitErrors,
  showValidationSummary,
  onChangeField,
  onChangeUnit,
  onReviewSubmit,
  onClearValues,
}) => {
  const totalIssues =
    (Object.keys(valueErrors) as SoilFieldKey[]).length +
    (Object.keys(unitErrors) as SoilFieldKey[]).length;

  const renderField = (field: SoilFieldConfig) => {
    const valueError = valueErrors[field.key];
    const unitError = unitErrors[field.key];
    const inputId = `soil-field-${field.key}`;
    const unitId = `soil-unit-${field.key}`;

    return (
      <div
        key={field.key}
        className="bg-[#FAF8F2] rounded-2xl p-4 sm:p-5 border border-[#E6E2D8] flex flex-col justify-between"
      >
        <div>
          <div className="flex items-start justify-between gap-2 mb-2.5">
            <label
              htmlFor={inputId}
              className="text-sm font-bold text-[#1B4D3E] leading-snug"
            >
              {field.label}
              {field.required ? (
                <span className="text-red-600 ml-1" aria-hidden="true">
                  *
                </span>
              ) : (
                <span className="text-[11px] font-medium text-[#5A6B63] ml-1.5">
                  (Optional)
                </span>
              )}
            </label>
          </div>

          {/* VALUE INPUT + EXPLICIT UNIT SELECTOR */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
            <div className="sm:col-span-7">
              <input
                id={inputId}
                type="text"
                inputMode="decimal"
                value={values[field.key]}
                onChange={(e) => onChangeField(field.key, e.target.value)}
                placeholder={field.placeholder}
                aria-invalid={Boolean(valueError)}
                aria-describedby={`${inputId}-help${valueError ? ` ${inputId}-error` : ''}`}
                className={`w-full px-3.5 py-2.5 rounded-xl bg-white border text-sm text-[#192A24] placeholder-stone-400 focus:outline-none transition ${
                  valueError
                    ? 'border-red-400 focus:border-red-600'
                    : 'border-[#E6E2D8] focus:border-[#1B4D3E]'
                }`}
              />
            </div>

            <div className="sm:col-span-5">
              {field.fixedUnit ? (
                <div
                  aria-label={`${field.label} unit`}
                  className="w-full h-full px-3 py-2.5 rounded-xl bg-white border border-[#E6E2D8] text-xs font-semibold text-[#1B4D3E] flex items-center justify-center text-center"
                >
                  {field.fixedUnit}
                </div>
              ) : (
                <select
                  id={unitId}
                  value={units[field.key]}
                  onChange={(e) => onChangeUnit(field.key, e.target.value)}
                  aria-label={`Select unit for ${field.label}`}
                  aria-invalid={Boolean(unitError)}
                  className={`w-full px-3 py-2.5 rounded-xl bg-white border text-xs sm:text-sm font-medium focus:outline-none cursor-pointer transition ${
                    units[field.key] === '' ? 'text-stone-500' : 'text-[#192A24]'
                  } ${
                    unitError
                      ? 'border-red-400 focus:border-red-600'
                      : 'border-[#E6E2D8] focus:border-[#1B4D3E]'
                  }`}
                >
                  <option value="">Select unit...</option>
                  {field.unitOptions.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              )}
            </div>
          </div>

          {valueError && (
            <p
              id={`${inputId}-error`}
              role="alert"
              className="text-xs font-medium text-red-700 mt-1.5 flex items-center gap-1"
            >
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{valueError}</span>
            </p>
          )}
          {unitError && (
            <p
              role="alert"
              className="text-xs font-medium text-red-700 mt-1 flex items-center gap-1"
            >
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{unitError}</span>
            </p>
          )}
        </div>

        <p
          id={`${inputId}-help`}
          className="text-xs text-[#5A6B63] leading-relaxed mt-2.5"
        >
          {field.helperText}
        </p>
      </div>
    );
  };

  return (
    <section
      id="manual-entry"
      aria-labelledby="manual-entry-heading"
      className="bg-white rounded-2xl p-6 sm:p-8 border border-[#E6E2D8] shadow-sm scroll-mt-24"
    >
      <div className="max-w-3xl mb-6">
        <span className="text-xs font-bold tracking-wider text-[#6B8E76] uppercase block mb-1">
          Option 2 • Manual Entry
        </span>
        <h2
          id="manual-entry-heading"
          className="text-xl sm:text-2xl font-bold text-[#1B4D3E]"
        >
          Enter Values Manually
        </h2>
        <p className="text-sm text-[#5A6B63] mt-1 leading-relaxed">
          Enter the measurements printed on your soil test report and explicitly select the exact unit shown on your lab sheet for each nutrient.
        </p>
      </div>

      {showValidationSummary && totalIssues > 0 && (
        <div
          role="alert"
          className="mb-6 flex items-start gap-2.5 p-4 rounded-xl bg-red-50 border border-red-200 text-xs sm:text-sm text-red-800"
        >
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
          <span>
            Please enter valid numeric values and confirm the exact laboratory units highlighted below before reviewing your soil details.
          </span>
        </div>
      )}

      <form onSubmit={onReviewSubmit} noValidate className="space-y-8">
        {/* REQUIRED CORE FIELDS */}
        <div>
          <div className="flex items-center justify-between border-b border-[#E6E2D8] pb-2.5 mb-5">
            <h3 className="text-base sm:text-lg font-bold text-[#1B4D3E]">
              Core Soil Properties
            </h3>
            <span className="text-xs text-[#5A6B63]">
              <span className="text-red-600 font-semibold">*</span> Required values &amp; units
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {CORE_SOIL_FIELDS.map(renderField)}
          </div>
        </div>

        {/* OPTIONAL MICRONUTRIENTS */}
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E6E2D8] pb-2.5 mb-5">
            <h3 className="text-base sm:text-lg font-bold text-[#1B4D3E]">
              Optional Micronutrients
            </h3>
            <span className="text-xs text-[#5A6B63]">
              Leave empty if not tested; select unit if entering a value
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {OPTIONAL_SOIL_FIELDS.map(renderField)}
          </div>
        </div>

        {/* FORM ACTIONS */}
        <div className="pt-4 border-t border-[#E6E2D8] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <button
            type="button"
            onClick={onClearValues}
            className="inline-flex items-center justify-center gap-2 bg-[#FAF8F2] hover:bg-stone-100 text-[#192A24] border border-[#E6E2D8] text-sm font-medium px-5 py-3 rounded-xl transition"
          >
            <RotateCcw className="w-4 h-4 text-[#6B8E76]" />
            <span>Clear Form Values</span>
          </button>

          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 bg-[#1B4D3E] hover:bg-[#143B30] text-white text-sm sm:text-base font-medium px-6 py-3.5 rounded-xl transition shadow-sm"
          >
            <span>Review Soil Details</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </form>
    </section>
  );
};

export default SoilValuesForm;
