import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Upload, ClipboardEdit, Search, Loader2, AlertCircle, FileText } from 'lucide-react';
import {
  SavedSoilTestRecord,
  SelectedReportFile,
  SoilFieldKey,
  SoilTestFormValues,
  SoilTestUnitErrors,
  SoilTestUnitSelections,
  SoilTestValueErrors,
} from '../types/soilTest';
import {
  ALL_SOIL_FIELDS,
  INITIAL_SOIL_UNITS,
  INITIAL_SOIL_VALUES,
  validateSingleSoilField,
  validateSoilForm,
} from '../data/soilTestFields';
import { fetchSoilTestById, submitSoilTest } from '../services/soilTestApi';
import SoilReportUpload from '../components/soil/SoilReportUpload';
import SoilValuesForm from '../components/soil/SoilValuesForm';
import SoilReviewSummary from '../components/soil/SoilReviewSummary';

export const SoilTestPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const [selectedFile, setSelectedFile] = useState<SelectedReportFile | null>(null);
  const [values, setValues] = useState<SoilTestFormValues>(INITIAL_SOIL_VALUES);
  const [units, setUnits] = useState<SoilTestUnitSelections>(INITIAL_SOIL_UNITS);
  const [valueErrors, setValueErrors] = useState<SoilTestValueErrors>({});
  const [unitErrors, setUnitErrors] = useState<SoilTestUnitErrors>({});
  const [showValidationSummary, setShowValidationSummary] = useState<boolean>(false);
  const [isReviewMode, setIsReviewMode] = useState<boolean>(false);

  // Submission state
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [savedRecord, setSavedRecord] = useState<SavedSoilTestRecord | null>(null);

  // Retrieve saved record state
  const [lookupId, setLookupId] = useState<string>('');
  const [isLoadingLookup, setIsLoadingLookup] = useState<boolean>(false);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [retrievedRecord, setRetrievedRecord] = useState<SavedSoilTestRecord | null>(null);

  // Support /soil-test?soilTestId=... navigation from Farmer Dashboard
  useEffect(() => {
    const querySoilId = searchParams.get('soilTestId')?.trim();
    if (!querySoilId) return;

    let isCancelled = false;
    setLookupId(querySoilId);
    setIsLoadingLookup(true);
    setLookupError(null);

    fetchSoilTestById(querySoilId)
      .then((record) => {
        if (!isCancelled) {
          setRetrievedRecord(record);
          setTimeout(() => {
            document
              .getElementById('retrieve-soil-section')
              ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }, 120);
        }
      })
      .catch((err) => {
        if (!isCancelled) {
          setRetrievedRecord(null);
          setLookupError(
            err instanceof Error ? err.message : 'Could not retrieve soil test record.'
          );
          setTimeout(() => {
            document
              .getElementById('retrieve-soil-section')
              ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }, 120);
        }
      })
      .finally(() => {
        if (!isCancelled) {
          setIsLoadingLookup(false);
        }
      });

    return () => {
      isCancelled = true;
    };
  }, [searchParams]);

  const revalidateField = (
    key: SoilFieldKey,
    nextVal: string,
    nextUnit: string
  ): void => {
    const config = ALL_SOIL_FIELDS.find((f) => f.key === key);
    if (!config) return;

    const { valueError, unitError } = validateSingleSoilField(
      config,
      nextVal,
      nextUnit
    );

    if (valueErrors[key] || valueError === undefined) {
      setValueErrors((prev) => {
        const updated = { ...prev };
        if (valueError) updated[key] = valueError;
        else delete updated[key];
        return updated;
      });
    }

    if (unitErrors[key] || unitError === undefined) {
      setUnitErrors((prev) => {
        const updated = { ...prev };
        if (unitError) updated[key] = unitError;
        else delete updated[key];
        return updated;
      });
    }
  };

  const handleFieldChange = (key: SoilFieldKey, newValue: string): void => {
    setValues((prev) => ({
      ...prev,
      [key]: newValue,
    }));
    if (valueErrors[key] || unitErrors[key]) {
      revalidateField(key, newValue, units[key]);
    }
  };

  const handleUnitChange = (key: SoilFieldKey, newUnit: string): void => {
    setUnits((prev) => ({
      ...prev,
      [key]: newUnit,
    }));
    if (valueErrors[key] || unitErrors[key]) {
      revalidateField(key, values[key], newUnit);
    }
  };

  const handleReviewSubmit = (e: React.FormEvent): void => {
    e.preventDefault();
    const result = validateSoilForm(values, units);

    if (!result.isValid) {
      setValueErrors(result.valueErrors);
      setUnitErrors(result.unitErrors);
      setShowValidationSummary(true);
      document
        .getElementById('manual-entry')
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }

    setValueErrors({});
    setUnitErrors({});
    setShowValidationSummary(false);
    setSubmitError(null);
    setSavedRecord(null);
    setIsReviewMode(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmitToServer = async (): Promise<void> => {
    setIsSubmitting(true);
    setSubmitError(null);
    try {
      const created = await submitSoilTest(values, units, selectedFile);
      setSavedRecord(created);
      setLookupId(created.id);
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : 'Failed to connect to the AgriShield backend server.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClearValues = (): void => {
    setValues(INITIAL_SOIL_VALUES);
    setUnits(INITIAL_SOIL_UNITS);
    setValueErrors({});
    setUnitErrors({});
    setShowValidationSummary(false);
  };

  const handleResetAll = (): void => {
    setSelectedFile(null);
    setValues(INITIAL_SOIL_VALUES);
    setUnits(INITIAL_SOIL_UNITS);
    setValueErrors({});
    setUnitErrors({});
    setShowValidationSummary(false);
    setSubmitError(null);
    setSavedRecord(null);
    setIsReviewMode(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLookupRecord = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    const trimmed = lookupId.trim();
    if (!trimmed) {
      setLookupError('Please enter a saved Soil Test Record ID.');
      setRetrievedRecord(null);
      return;
    }

    setIsLoadingLookup(true);
    setLookupError(null);
    try {
      const record = await fetchSoilTestById(trimmed);
      setRetrievedRecord(record);
    } catch (err) {
      setRetrievedRecord(null);
      setLookupError(
        err instanceof Error
          ? err.message
          : 'Could not retrieve soil test record.'
      );
    } finally {
      setIsLoadingLookup(false);
    }
  };

  const scrollToSection = (sectionId: string, focusFieldId?: string): void => {
    document
      .getElementById(sectionId)
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    if (focusFieldId) {
      setTimeout(() => {
        document.getElementById(focusFieldId)?.focus();
      }, 250);
    }
  };

  return (
    <div className="py-10 sm:py-14">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 sm:space-y-10">
        
        {/* PAGE HEADER */}
        <header className="max-w-3xl">
          <span className="text-xs font-bold tracking-wider text-[#6B8E76] uppercase block mb-2">
            Soil Health Input
          </span>
          <h1 className="text-3xl sm:text-4xl font-bold text-[#1B4D3E] tracking-tight mb-3">
            Soil Test Analysis
          </h1>
          <p className="text-sm sm:text-base text-[#5A6B63] leading-relaxed">
            Testing your soil helps you understand soil pH, organic matter, and nutrient levels before selecting crops or amendments. Upload your lab report, enter values with their exact units below, and save your record.
          </p>
        </header>

        {/* TWO CLEARLY VISIBLE OPTIONS (SHOWN IN ENTRY MODE) */}
        {!isReviewMode && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <button
              type="button"
              onClick={() => scrollToSection('upload-report')}
              className="bg-white hover:bg-[#FAF8F2] text-left rounded-2xl p-5 border border-[#E6E2D8] hover:border-[#6B8E76] shadow-sm transition flex items-start gap-4"
            >
              <div className="w-11 h-11 rounded-xl bg-[#FAF8F2] border border-[#E6E2D8] text-[#1B4D3E] flex items-center justify-center shrink-0">
                <Upload className="w-5 h-5" />
              </div>
              <div>
                <span className="text-sm sm:text-base font-bold text-[#1B4D3E] block">
                  Upload Soil Report
                </span>
                <span className="text-xs sm:text-sm text-[#5A6B63] block mt-0.5">
                  Attach a PDF, JPG, JPEG, or PNG report from your device.
                </span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => scrollToSection('manual-entry', 'soil-field-ph')}
              className="bg-white hover:bg-[#FAF8F2] text-left rounded-2xl p-5 border border-[#E6E2D8] hover:border-[#6B8E76] shadow-sm transition flex items-start gap-4"
            >
              <div className="w-11 h-11 rounded-xl bg-[#FAF8F2] border border-[#E6E2D8] text-[#1B4D3E] flex items-center justify-center shrink-0">
                <ClipboardEdit className="w-5 h-5" />
              </div>
              <div>
                <span className="text-sm sm:text-base font-bold text-[#1B4D3E] block">
                  Enter Values Manually
                </span>
                <span className="text-xs sm:text-sm text-[#5A6B63] block mt-0.5">
                  Type your pH, EC, organic carbon, and nutrients with exact units.
                </span>
              </div>
            </button>
          </div>
        )}

        {/* ENTRY WORKSPACE OR REVIEW VIEW */}
        {!isReviewMode ? (
          <div className="space-y-8">
            <SoilReportUpload
              selectedFile={selectedFile}
              onSelectFile={setSelectedFile}
            />
            <SoilValuesForm
              values={values}
              units={units}
              valueErrors={valueErrors}
              unitErrors={unitErrors}
              showValidationSummary={showValidationSummary}
              onChangeField={handleFieldChange}
              onChangeUnit={handleUnitChange}
              onReviewSubmit={handleReviewSubmit}
              onClearValues={handleClearValues}
            />
          </div>
        ) : (
          <SoilReviewSummary
            values={values}
            units={units}
            selectedFile={selectedFile}
            isSubmitting={isSubmitting}
            submitError={submitError}
            savedRecord={savedRecord}
            onSubmitToServer={handleSubmitToServer}
            onEditDetails={() => {
              setSubmitError(null);
              setIsReviewMode(false);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onResetAll={handleResetAll}
          />
        )}

        {/* RETRIEVE SAVED SOIL TEST RECORD */}
        <section
          id="retrieve-soil-section"
          aria-labelledby="retrieve-soil-heading"
          className="bg-white rounded-2xl p-6 sm:p-8 border border-[#E6E2D8] shadow-sm space-y-5 scroll-mt-24"
        >
          <div>
            <span className="text-xs font-bold tracking-wider text-[#6B8E76] uppercase block mb-1">
              Record Lookup
            </span>
            <h2
              id="retrieve-soil-heading"
              className="text-lg sm:text-xl font-bold text-[#1B4D3E]"
            >
              Retrieve a Saved Soil Test Record
            </h2>
            <p className="text-xs sm:text-sm text-[#5A6B63] mt-1">
              Enter your Soil Test Record ID to inspect previously submitted laboratory measurements and units.
            </p>
          </div>

          <form
            onSubmit={handleLookupRecord}
            className="flex flex-col sm:flex-row gap-3"
          >
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={lookupId}
                onChange={(e) => setLookupId(e.target.value)}
                placeholder="Enter Soil Test Record ID..."
                aria-label="Soil Test Record ID"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#FAF8F2] border border-[#E6E2D8] text-sm text-[#192A24] placeholder-stone-400 focus:outline-none focus:border-[#1B4D3E] focus:bg-white transition"
              />
            </div>
            <button
              type="submit"
              disabled={isLoadingLookup}
              className="inline-flex items-center justify-center gap-2 bg-[#1B4D3E] hover:bg-[#143B30] text-white text-sm font-medium px-5 py-2.5 rounded-xl transition shadow-sm disabled:opacity-60 shrink-0"
            >
              {isLoadingLookup ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Fetching...</span>
                </>
              ) : (
                <span>Retrieve Record</span>
              )}
            </button>
          </form>

          {lookupError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 p-4 rounded-xl bg-red-50 border border-red-200 text-xs sm:text-sm text-red-800"
            >
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              <span>{lookupError}</span>
            </div>
          )}

          {retrievedRecord && (
            <div className="bg-[#FAF8F2] rounded-2xl p-5 border border-[#E6E2D8] space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E6E2D8]">
                <div className="text-xs sm:text-sm font-bold text-[#1B4D3E]">
                  Record ID: <span className="font-mono">{retrievedRecord.id}</span>
                </div>
                <span className="text-xs text-[#5A6B63]">
                  Saved: {new Date(retrievedRecord.createdAt).toLocaleString()}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs sm:text-sm">
                <div>
                  <span className="text-[#5A6B63] block text-xs">Soil pH</span>
                  <strong className="text-[#1B4D3E]">
                    {retrievedRecord.ph} {retrievedRecord.nutrientUnits.ph}
                  </strong>
                </div>
                <div>
                  <span className="text-[#5A6B63] block text-xs">EC</span>
                  <strong className="text-[#1B4D3E]">
                    {retrievedRecord.electricalConductivity}{' '}
                    {retrievedRecord.nutrientUnits.electricalConductivity}
                  </strong>
                </div>
                <div>
                  <span className="text-[#5A6B63] block text-xs">Organic Carbon</span>
                  <strong className="text-[#1B4D3E]">
                    {retrievedRecord.organicCarbon}{' '}
                    {retrievedRecord.nutrientUnits.organicCarbon}
                  </strong>
                </div>
                <div>
                  <span className="text-[#5A6B63] block text-xs">Nitrogen (N)</span>
                  <strong className="text-[#1B4D3E]">
                    {retrievedRecord.nitrogen} {retrievedRecord.nutrientUnits.nitrogen}
                  </strong>
                </div>
                <div>
                  <span className="text-[#5A6B63] block text-xs">Phosphorus (P)</span>
                  <strong className="text-[#1B4D3E]">
                    {retrievedRecord.phosphorus} {retrievedRecord.nutrientUnits.phosphorus}
                  </strong>
                </div>
                <div>
                  <span className="text-[#5A6B63] block text-xs">Potassium (K)</span>
                  <strong className="text-[#1B4D3E]">
                    {retrievedRecord.potassium} {retrievedRecord.nutrientUnits.potassium}
                  </strong>
                </div>
                {retrievedRecord.zinc !== null && (
                  <div>
                    <span className="text-[#5A6B63] block text-xs">Zinc (Zn)</span>
                    <strong className="text-[#1B4D3E]">
                      {retrievedRecord.zinc} {retrievedRecord.nutrientUnits.zinc || ''}
                    </strong>
                  </div>
                )}
                {retrievedRecord.iron !== null && (
                  <div>
                    <span className="text-[#5A6B63] block text-xs">Iron (Fe)</span>
                    <strong className="text-[#1B4D3E]">
                      {retrievedRecord.iron} {retrievedRecord.nutrientUnits.iron || ''}
                    </strong>
                  </div>
                )}
                {retrievedRecord.sulphur !== null && (
                  <div>
                    <span className="text-[#5A6B63] block text-xs">Sulphur (S)</span>
                    <strong className="text-[#1B4D3E]">
                      {retrievedRecord.sulphur} {retrievedRecord.nutrientUnits.sulphur || ''}
                    </strong>
                  </div>
                )}
                {retrievedRecord.boron !== null && (
                  <div>
                    <span className="text-[#5A6B63] block text-xs">Boron (B)</span>
                    <strong className="text-[#1B4D3E]">
                      {retrievedRecord.boron} {retrievedRecord.nutrientUnits.boron || ''}
                    </strong>
                  </div>
                )}
              </div>

              {retrievedRecord.reportFileName && (
                <div className="pt-2 border-t border-[#E6E2D8] flex items-center gap-2 text-xs text-[#5A6B63]">
                  <FileText className="w-4 h-4 text-[#1B4D3E]" />
                  <span>
                    Attached Report: <strong>{retrievedRecord.reportFileName}</strong>
                  </span>
                </div>
              )}
            </div>
          )}
        </section>

      </div>
    </div>
  );
};

export default SoilTestPage;
