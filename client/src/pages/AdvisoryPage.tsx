import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  Bug,
  CheckCircle2,
  ClipboardCheck,
  FileSearch,
  FlaskConical,
  Leaf,
  Loader2,
  Search,
  Sprout,
} from 'lucide-react';
import { CROPS_DATA } from '../data/cropsData';
import { PESTS_DATA } from '../data/pestsData';
import { useAuth } from '../context/AuthContext';
import {
  fetchAdvisoryById,
  generateAdvisory,
} from '../services/advisoryApi';
import {
  fetchRecentSoilTests,
  fetchSoilTestById,
} from '../services/soilTestApi';
import { SavedAdvisoryRecord } from '../types/advisory';
import { SavedSoilTestRecord } from '../types/soilTest';
import AdvisoryResultsDashboard from '../components/advisory/AdvisoryResultsDashboard';

type GrowthStage =
  | ''
  | 'seedling'
  | 'vegetative'
  | 'flowering'
  | 'fruiting'
  | 'maturity';

type SeverityLevel = '' | 'low' | 'moderate' | 'severe';

interface AdvisoryFormErrors {
  crop?: string;
  customCropName?: string;
  growthStage?: string;
  symptoms?: string;
}

const GROWTH_STAGES: Array<{ value: Exclude<GrowthStage, ''>; label: string; hint: string }> = [
  {
    value: 'seedling',
    label: 'Seedling / Nursery Stage',
    hint: 'Early germination, transplanting, or tender shoot emergence',
  },
  {
    value: 'vegetative',
    label: 'Vegetative Growth Stage',
    hint: 'Active leaf, stem, tiller, or canopy development',
  },
  {
    value: 'flowering',
    label: 'Flowering / Reproductive Stage',
    hint: 'Bud formation, tasseling, panicle initiation, or pollination',
  },
  {
    value: 'fruiting',
    label: 'Fruiting / Grain Filling Stage',
    hint: 'Pod, boll, tuber, or grain development',
  },
  {
    value: 'maturity',
    label: 'Maturity / Pre-Harvest Stage',
    hint: 'Ripening, senescence, or approaching harvest',
  },
];

const SEVERITY_OPTIONS: Array<{
  value: Exclude<SeverityLevel, ''>;
  label: string;
  description: string;
}> = [
  {
    value: 'low',
    label: 'Low / Early Signs',
    description: 'Isolated plants or minor leaf damage observed',
  },
  {
    value: 'moderate',
    label: 'Moderate / Spreading',
    description: 'Noticeable patches across sections of the field',
  },
  {
    value: 'severe',
    label: 'Severe / Widespread',
    description: 'Heavy infestation affecting crop vigor across the plot',
  },
];

const OTHER_CROP_VALUE = '__other__';
const UNIDENTIFIED_PEST_VALUE = '__unidentified__';

export const AdvisoryPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const { isAuthenticated } = useAuth();

  // Crop & stage inputs
  const [selectedCropId, setSelectedCropId] = useState<string>('');
  const [customCropName, setCustomCropName] = useState<string>('');
  const [growthStage, setGrowthStage] = useState<GrowthStage>('');

  // Pest & symptom inputs
  const [selectedPestId, setSelectedPestId] = useState<string>('');
  const [symptoms, setSymptoms] = useState<string>('');
  const [severity, setSeverity] = useState<SeverityLevel>('');

  // Optional saved soil test integration
  const [recentSoilTests, setRecentSoilTests] = useState<SavedSoilTestRecord[]>([]);
  const [isLoadingRecentSoil, setIsLoadingRecentSoil] = useState<boolean>(false);
  const [recentSoilNotice, setRecentSoilNotice] = useState<string | null>(null);
  const [selectedSoilTest, setSelectedSoilTest] = useState<SavedSoilTestRecord | null>(null);
  const [manualSoilId, setManualSoilId] = useState<string>('');
  const [isLookingUpSoil, setIsLookingUpSoil] = useState<boolean>(false);
  const [soilLookupError, setSoilLookupError] = useState<string | null>(null);

  // Validation & recommendation engine submission state
  const [errors, setErrors] = useState<AdvisoryFormErrors>({});
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [generateError, setGenerateError] = useState<string | null>(null);
  const [generatedAdvisory, setGeneratedAdvisory] = useState<SavedAdvisoryRecord | null>(null);

  // Saved advisory retrieval by ID
  const [advisoryLookupId, setAdvisoryLookupId] = useState<string>('');
  const [isLookingUpAdvisory, setIsLookingUpAdvisory] = useState<boolean>(false);
  const [advisoryLookupError, setAdvisoryLookupError] = useState<string | null>(null);

  const clearGeneratedResult = (): void => {
    setGeneratedAdvisory(null);
    setGenerateError(null);
  };

  const selectedCrop = useMemo(
    () => CROPS_DATA.find((crop) => crop.id === selectedCropId) ?? null,
    [selectedCropId]
  );

  const selectedPest = useMemo(
    () => PESTS_DATA.find((pest) => pest.id === selectedPestId) ?? null,
    [selectedPestId]
  );

  // Order pests so pests affecting the chosen crop appear first
  const orderedPests = useMemo(() => {
    if (!selectedCrop) return PESTS_DATA;
    const cropLower = selectedCrop.name.toLowerCase();
    const matching = PESTS_DATA.filter((pest) =>
      cropLower.includes(pest.affectedCrop.toLowerCase())
    );
    const others = PESTS_DATA.filter(
      (pest) => !cropLower.includes(pest.affectedCrop.toLowerCase())
    );
    return [...matching, ...others];
  }, [selectedCrop]);

  // Load recent soil tests (gracefully handles offline/unconfigured database)
  useEffect(() => {
    let isCancelled = false;

    const loadSoilContext = async () => {
      setIsLoadingRecentSoil(true);
      setRecentSoilNotice(null);

      try {
        const records = await fetchRecentSoilTests();
        if (!isCancelled) {
          setRecentSoilTests(records);
        }
      } catch (err) {
        if (!isCancelled) {
          setRecentSoilNotice(
            err instanceof Error
              ? err.message
              : 'Saved soil test list is currently unavailable.'
          );
        }
      } finally {
        if (!isCancelled) {
          setIsLoadingRecentSoil(false);
        }
      }
    };

    void loadSoilContext();

    return () => {
      isCancelled = true;
    };
  }, [isAuthenticated]);

  // Pre-load saved advisory when navigated from /advisory?advisoryId=...
  useEffect(() => {
    const queryAdvisoryId = searchParams.get('advisoryId')?.trim();
    if (!queryAdvisoryId) return;

    let isCancelled = false;
    setAdvisoryLookupId(queryAdvisoryId);
    setIsLookingUpAdvisory(true);
    setAdvisoryLookupError(null);

    fetchAdvisoryById(queryAdvisoryId)
      .then((record) => {
        if (!isCancelled) {
          setGeneratedAdvisory(record);
          setGenerateError(null);
          setTimeout(() => {
            document
              .getElementById('advisory-results-section')
              ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }, 120);
        }
      })
      .catch((err) => {
        if (!isCancelled) {
          setAdvisoryLookupError(
            err instanceof Error ? err.message : 'Unable to retrieve the saved advisory.'
          );
        }
      })
      .finally(() => {
        if (!isCancelled) {
          setIsLookingUpAdvisory(false);
        }
      });

    return () => {
      isCancelled = true;
    };
  }, [searchParams]);

  // Pre-select a soil test when navigated from /soil-test?soilTestId=...
  useEffect(() => {
    const querySoilId = searchParams.get('soilTestId')?.trim();
    if (!querySoilId) return;

    let isCancelled = false;
    setManualSoilId(querySoilId);
    setIsLookingUpSoil(true);
    setSoilLookupError(null);

    fetchSoilTestById(querySoilId)
      .then((record) => {
        if (!isCancelled) {
          setSelectedSoilTest(record);
        }
      })
      .catch((err) => {
        if (!isCancelled) {
          setSoilLookupError(
            err instanceof Error ? err.message : 'Unable to load referenced soil test record.'
          );
        }
      })
      .finally(() => {
        if (!isCancelled) {
          setIsLookingUpSoil(false);
        }
      });

    return () => {
      isCancelled = true;
    };
  }, [searchParams]);

  const handleSelectRecentSoil = (id: string) => {
    setSoilLookupError(null);
    if (!id) {
      setSelectedSoilTest(null);
      return;
    }
    const found = recentSoilTests.find((item) => item.id === id) ?? null;
    setSelectedSoilTest(found);
    if (found) {
      setManualSoilId(found.id);
    }
  };

  const handleManualSoilLookup = async () => {
    const trimmed = manualSoilId.trim();
    if (!trimmed) {
      setSoilLookupError('Enter a saved Soil Test ID to attach.');
      return;
    }

    setIsLookingUpSoil(true);
    setSoilLookupError(null);
    try {
      const record = await fetchSoilTestById(trimmed);
      setSelectedSoilTest(record);
    } catch (err) {
      setSelectedSoilTest(null);
      setSoilLookupError(
        err instanceof Error ? err.message : 'Unable to retrieve the soil test record.'
      );
    } finally {
      setIsLookingUpSoil(false);
    }
  };

  const validateForm = (): boolean => {
    const nextErrors: AdvisoryFormErrors = {};

    if (!selectedCropId) {
      nextErrors.crop = 'Please select your crop or choose Other.';
    } else if (selectedCropId === OTHER_CROP_VALUE && customCropName.trim().length < 2) {
      nextErrors.customCropName = 'Please enter the crop name (at least 2 characters).';
    }

    if (!growthStage) {
      nextErrors.growthStage = 'Please select the current growth stage of your crop.';
    }

    if (symptoms.trim().length < 10) {
      nextErrors.symptoms =
        'Please describe the observed field symptoms in at least 10 characters.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm() || growthStage === '') {
      clearGeneratedResult();
      return;
    }

    setIsGenerating(true);
    setGenerateError(null);

    try {
      const saved = await generateAdvisory({
        cropId: selectedCrop ? selectedCrop.id : undefined,
        cropName:
          selectedCropId === OTHER_CROP_VALUE
            ? customCropName.trim()
            : selectedCrop?.name,
        growthStage,
        pestId: selectedPestId || undefined,
        pestName: selectedPest ? selectedPest.name : undefined,
        symptoms: symptoms.trim(),
        severity: severity || null,
        soilTestId: selectedSoilTest?.id ?? null,
      });

      setGeneratedAdvisory(saved);
      setAdvisoryLookupId(saved.id);
    } catch (err) {
      setGeneratedAdvisory(null);
      setGenerateError(
        err instanceof Error
          ? err.message
          : 'Failed to generate advisory. Please ensure the backend API is running.'
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const handleLookupAdvisoryById = async () => {
    const trimmed = advisoryLookupId.trim();
    if (!trimmed) {
      setAdvisoryLookupError('Please enter a saved Advisory ID.');
      return;
    }

    setIsLookingUpAdvisory(true);
    setAdvisoryLookupError(null);
    try {
      const record = await fetchAdvisoryById(trimmed);
      setGeneratedAdvisory(record);
      setGenerateError(null);
    } catch (err) {
      setAdvisoryLookupError(
        err instanceof Error ? err.message : 'Unable to retrieve the saved advisory.'
      );
    } finally {
      setIsLookingUpAdvisory(false);
    }
  };

  const handleResetForm = () => {
    setSelectedCropId('');
    setCustomCropName('');
    setGrowthStage('');
    setSelectedPestId('');
    setSymptoms('');
    setSeverity('');
    setSelectedSoilTest(null);
    setManualSoilId('');
    setSoilLookupError(null);
    setErrors({});
    clearGeneratedResult();
  };

  return (
    <div className="bg-[#FAF8F2] min-h-screen pb-20">
      {/* Header Banner */}
      <section className="bg-[#1B4D3E] text-white py-14 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-emerald-100 text-xs font-semibold uppercase tracking-wider mb-4">
            <Sprout className="w-3.5 h-3.5" />
            Crop, Pest & Soil Input Intake
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight mb-4">
            Get Crop &amp; Pest Advisory
          </h1>
          <p className="text-emerald-100/90 text-base sm:text-lg max-w-3xl leading-relaxed">
            Record your crop details, current growth stage, observed pests or field symptoms, and
            optionally attach a saved soil test report. Structured inputs entered here will power
            AgriShield&apos;s soil- and crop-aware pesticide safety and organic alternative guidance.
          </p>
        </div>
      </section>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6">
        {(isLookingUpAdvisory || advisoryLookupError) && searchParams.get('advisoryId') && (
          <div className="mb-6">
            {isLookingUpAdvisory ? (
              <div className="rounded-2xl bg-white border border-[#1B4D3E]/20 p-4 flex items-center gap-3 text-sm text-[#192A24] shadow-sm">
                <Loader2 className="w-4 h-4 animate-spin text-[#1B4D3E]" />
                <span>Loading saved advisory record...</span>
              </div>
            ) : advisoryLookupError ? (
              <div
                role="alert"
                className="rounded-2xl bg-red-50 border border-red-200 p-4 flex items-start gap-3 text-sm text-red-900 shadow-sm"
              >
                <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold">Unable to Open Requested Advisory</p>
                  <p className="mt-0.5">{advisoryLookupError}</p>
                </div>
              </div>
            ) : null}
          </div>
        )}
        <form onSubmit={handleSubmit} noValidate className="space-y-8">
          {/* Card 1: Crop & Growth Stage */}
          <div className="bg-white rounded-2xl border border-[#1B4D3E]/10 shadow-sm p-6 sm:p-8">
            <div className="flex items-start gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-[#1B4D3E]/10 text-[#1B4D3E] flex items-center justify-center shrink-0">
                <Leaf className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-[#192A24]">1. Crop &amp; Growth Stage</h2>
                <p className="text-sm text-[#192A24]/70 mt-0.5">
                  Identify the crop under observation and its present stage in the field.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label
                  htmlFor="advisory-crop"
                  className="block text-sm font-semibold text-[#192A24] mb-1.5"
                >
                  Select Crop <span className="text-red-600">*</span>
                </label>
                <select
                  id="advisory-crop"
                  value={selectedCropId}
                  onChange={(e) => {
                    setSelectedCropId(e.target.value);
                    clearGeneratedResult();
                    if (errors.crop) {
                      setErrors((prev) => ({ ...prev, crop: undefined }));
                    }
                  }}
                  className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-[#192A24] bg-white focus:outline-none focus:ring-2 focus:ring-[#1B4D3E] ${
                    errors.crop ? 'border-red-500' : 'border-slate-300'
                  }`}
                >
                  <option value="">-- Choose a crop --</option>
                  {CROPS_DATA.map((crop) => (
                    <option key={crop.id} value={crop.id}>
                      {crop.name} ({crop.category})
                    </option>
                  ))}
                  <option value={OTHER_CROP_VALUE}>Other / Crop Not Listed</option>
                </select>
                {errors.crop && (
                  <p className="mt-1.5 text-xs text-red-600 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    {errors.crop}
                  </p>
                )}

                {selectedCropId === OTHER_CROP_VALUE && (
                  <div className="mt-4">
                    <label
                      htmlFor="custom-crop-name"
                      className="block text-sm font-semibold text-[#192A24] mb-1.5"
                    >
                      Specify Crop Name <span className="text-red-600">*</span>
                    </label>
                    <input
                      id="custom-crop-name"
                      type="text"
                      value={customCropName}
                      onChange={(e) => {
                        setCustomCropName(e.target.value);
                        clearGeneratedResult();
                        if (errors.customCropName) {
                          setErrors((prev) => ({ ...prev, customCropName: undefined }));
                        }
                      }}
                      placeholder="e.g., Sugarcane, Chilli, Soybean"
                      className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-[#192A24] focus:outline-none focus:ring-2 focus:ring-[#1B4D3E] ${
                        errors.customCropName ? 'border-red-500' : 'border-slate-300'
                      }`}
                    />
                    {errors.customCropName && (
                      <p className="mt-1.5 text-xs text-red-600 flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                        {errors.customCropName}
                      </p>
                    )}
                  </div>
                )}
              </div>

              <div>
                <label
                  htmlFor="advisory-stage"
                  className="block text-sm font-semibold text-[#192A24] mb-1.5"
                >
                  Current Growth Stage <span className="text-red-600">*</span>
                </label>
                <select
                  id="advisory-stage"
                  value={growthStage}
                  onChange={(e) => {
                    setGrowthStage(e.target.value as GrowthStage);
                    clearGeneratedResult();
                    if (errors.growthStage) {
                      setErrors((prev) => ({ ...prev, growthStage: undefined }));
                    }
                  }}
                  className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-[#192A24] bg-white focus:outline-none focus:ring-2 focus:ring-[#1B4D3E] ${
                    errors.growthStage ? 'border-red-500' : 'border-slate-300'
                  }`}
                >
                  <option value="">-- Choose growth stage --</option>
                  {GROWTH_STAGES.map((stage) => (
                    <option key={stage.value} value={stage.value}>
                      {stage.label}
                    </option>
                  ))}
                </select>
                {errors.growthStage && (
                  <p className="mt-1.5 text-xs text-red-600 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    {errors.growthStage}
                  </p>
                )}
                {growthStage && (
                  <p className="mt-1.5 text-xs text-[#192A24]/70">
                    {GROWTH_STAGES.find((s) => s.value === growthStage)?.hint}
                  </p>
                )}
              </div>
            </div>

            {selectedCrop && (
              <div className="mt-6 rounded-xl bg-[#FAF8F2] border border-[#6B8E76]/25 p-4 flex flex-col sm:flex-row gap-4 items-start sm:items-center">
                <img
                  src={selectedCrop.image}
                  alt={selectedCrop.imageAlt}
                  className="w-20 h-20 rounded-lg object-cover shrink-0 border border-[#1B4D3E]/15"
                />
                <div className="text-sm">
                  <div className="font-semibold text-[#192A24]">
                    {selectedCrop.name}{' '}
                    <span className="font-normal italic text-[#192A24]/65">
                      ({selectedCrop.scientificName})
                    </span>
                  </div>
                  <p className="text-[#192A24]/75 mt-1">{selectedCrop.shortDescription}</p>
                  <p className="text-xs text-[#1B4D3E] font-medium mt-1.5">
                    Typical soil context: {selectedCrop.soilRequirements}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Card 2: Pest / Disease & Symptoms */}
          <div className="bg-white rounded-2xl border border-[#1B4D3E]/10 shadow-sm p-6 sm:p-8">
            <div className="flex items-start gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-[#1B4D3E]/10 text-[#1B4D3E] flex items-center justify-center shrink-0">
                <Bug className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-[#192A24]">
                  2. Pest Observation &amp; Field Symptoms
                </h2>
                <p className="text-sm text-[#192A24]/70 mt-0.5">
                  Choose a suspected pest if recognized and describe visible crop symptoms.
                </p>
              </div>
            </div>

            <div className="space-y-6">
              <div>
                <label
                  htmlFor="advisory-pest"
                  className="block text-sm font-semibold text-[#192A24] mb-1.5"
                >
                  Suspected Pest (Optional)
                </label>
                <select
                  id="advisory-pest"
                  value={selectedPestId}
                  onChange={(e) => {
                    setSelectedPestId(e.target.value);
                    clearGeneratedResult();
                  }}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#192A24] bg-white focus:outline-none focus:ring-2 focus:ring-[#1B4D3E]"
                >
                  <option value="">-- Select known pest (if observed) --</option>
                  <option value={UNIDENTIFIED_PEST_VALUE}>
                    Not Sure / Unidentified — Describe Symptoms Below
                  </option>
                  {orderedPests.map((pest) => (
                    <option key={pest.id} value={pest.id}>
                      {pest.name} — Commonly affects {pest.affectedCrop}
                    </option>
                  ))}
                </select>
              </div>

              {selectedPest && (
                <div className="rounded-xl bg-[#FAF8F2] border border-[#6B8E76]/25 p-4 flex flex-col sm:flex-row gap-4 items-start">
                  <img
                    src={selectedPest.image}
                    alt={selectedPest.imageAlt}
                    className="w-20 h-20 rounded-lg object-cover shrink-0 border border-[#1B4D3E]/15"
                  />
                  <div className="text-sm">
                    <div className="font-semibold text-[#192A24]">
                      {selectedPest.name}{' '}
                      <span className="font-normal italic text-[#192A24]/65">
                        ({selectedPest.scientificName})
                      </span>
                    </div>
                    <p className="text-[#192A24]/75 mt-1">{selectedPest.shortDescription}</p>
                    {selectedPest.symptoms.length > 0 && (
                      <p className="text-xs text-[#192A24]/80 mt-2">
                        <span className="font-semibold text-[#1B4D3E]">Reference signs: </span>
                        {selectedPest.symptoms.slice(0, 2).join('; ')}
                      </p>
                    )}
                  </div>
                </div>
              )}

              <div>
                <label
                  htmlFor="advisory-symptoms"
                  className="block text-sm font-semibold text-[#192A24] mb-1.5"
                >
                  Observed Crop Symptoms <span className="text-red-600">*</span>
                </label>
                <textarea
                  id="advisory-symptoms"
                  rows={4}
                  value={symptoms}
                  onChange={(e) => {
                    setSymptoms(e.target.value);
                    clearGeneratedResult();
                    if (errors.symptoms) {
                      setErrors((prev) => ({ ...prev, symptoms: undefined }));
                    }
                  }}
                  placeholder="Describe leaf discoloration, holes, chewing marks, wilting, sticky honeydew, lodging, root damage, or when symptoms started..."
                  className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-[#192A24] focus:outline-none focus:ring-2 focus:ring-[#1B4D3E] ${
                    errors.symptoms ? 'border-red-500' : 'border-slate-300'
                  }`}
                />
                {errors.symptoms ? (
                  <p className="mt-1.5 text-xs text-red-600 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    {errors.symptoms}
                  </p>
                ) : (
                  <p className="mt-1.5 text-xs text-[#192A24]/65">
                    Specific visual signs help ensure safe pesticide vs. organic alternative evaluation.
                  </p>
                )}
              </div>

              <div>
                <span className="block text-sm font-semibold text-[#192A24] mb-2">
                  Infestation Severity (Optional)
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {SEVERITY_OPTIONS.map((option) => {
                    const isActive = severity === option.value;
                    return (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() => {
                          setSeverity(isActive ? '' : option.value);
                          clearGeneratedResult();
                        }}
                        className={`text-left rounded-xl border p-3.5 transition-colors ${
                          isActive
                            ? 'border-[#1B4D3E] bg-[#1B4D3E]/5 ring-1 ring-[#1B4D3E]'
                            : 'border-slate-200 hover:border-[#6B8E76] bg-white'
                        }`}
                      >
                        <div className="text-sm font-semibold text-[#192A24]">{option.label}</div>
                        <div className="text-xs text-[#192A24]/70 mt-1">{option.description}</div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Card 3: Optional Saved Soil Test Context */}
          <div className="bg-white rounded-2xl border border-[#1B4D3E]/10 shadow-sm p-6 sm:p-8">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#1B4D3E]/10 text-[#1B4D3E] flex items-center justify-center shrink-0">
                  <FlaskConical className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-[#192A24]">
                    3. Attach Saved Soil Test Report (Optional)
                  </h2>
                  <p className="text-sm text-[#192A24]/70 mt-0.5">
                    Link a saved soil test from PostgreSQL to provide soil pH and nutrient context.
                  </p>
                </div>
              </div>
              <Link
                to="/soil-test"
                className="inline-flex items-center justify-center rounded-lg border border-[#1B4D3E]/30 px-3.5 py-2 text-xs font-semibold text-[#1B4D3E] hover:bg-[#1B4D3E]/5 transition-colors shrink-0"
              >
                New Soil Test Input
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label
                  htmlFor="recent-soil-select"
                  className="block text-sm font-semibold text-[#192A24] mb-1.5"
                >
                  Recent Saved Soil Tests
                </label>
                {isLoadingRecentSoil ? (
                  <div className="flex items-center gap-2 text-sm text-[#192A24]/70 py-2.5">
                    <Loader2 className="w-4 h-4 animate-spin text-[#1B4D3E]" />
                    Loading saved soil tests...
                  </div>
                ) : (
                  <select
                    id="recent-soil-select"
                    value={selectedSoilTest?.id ?? ''}
                    onChange={(e) => handleSelectRecentSoil(e.target.value)}
                    disabled={recentSoilTests.length === 0}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#192A24] bg-white disabled:bg-slate-50 disabled:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#1B4D3E]"
                  >
                    <option value="">
                      {recentSoilTests.length > 0
                        ? '-- Optional: choose a saved soil test --'
                        : '-- No saved soil tests loaded --'}
                    </option>
                    {recentSoilTests.map((record) => (
                      <option key={record.id} value={record.id}>
                        {new Date(record.createdAt).toLocaleDateString()} — pH {record.ph}, N{' '}
                        {record.nitrogen} {record.nutrientUnits.nitrogen} (ID:{' '}
                        {record.id.slice(0, 8)}...)
                      </option>
                    ))}
                  </select>
                )}
                {recentSoilNotice && (
                  <p className="mt-1.5 text-xs text-amber-700">{recentSoilNotice}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="manual-soil-id"
                  className="block text-sm font-semibold text-[#192A24] mb-1.5"
                >
                  Or Look Up by Soil Test ID
                </label>
                <div className="flex gap-2">
                  <input
                    id="manual-soil-id"
                    type="text"
                    value={manualSoilId}
                    onChange={(e) => setManualSoilId(e.target.value)}
                    placeholder="Paste Soil Test UUID"
                    className="flex-1 rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#192A24] focus:outline-none focus:ring-2 focus:ring-[#1B4D3E]"
                  />
                  <button
                    type="button"
                    onClick={handleManualSoilLookup}
                    disabled={isLookingUpSoil}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#6B8E76] hover:bg-[#5b7b65] text-white px-4 py-2.5 text-sm font-semibold transition-colors disabled:opacity-60"
                  >
                    {isLookingUpSoil ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <FileSearch className="w-4 h-4" />
                    )}
                    Attach
                  </button>
                </div>
                {soilLookupError && (
                  <p className="mt-1.5 text-xs text-red-600 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    {soilLookupError}
                  </p>
                )}
              </div>
            </div>

            {selectedSoilTest && (
              <div className="mt-5 rounded-xl bg-emerald-50/70 border border-emerald-200 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-2 text-sm font-semibold text-[#1B4D3E]">
                    <CheckCircle2 className="w-4 h-4" />
                    Attached Soil Test Record ({selectedSoilTest.id})
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedSoilTest(null);
                      setManualSoilId('');
                    }}
                    className="text-xs font-medium text-slate-600 hover:text-red-700 underline"
                  >
                    Detach Soil Test
                  </button>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2.5 text-xs">
                  <div className="bg-white rounded-lg p-2.5 border border-emerald-100">
                    <span className="text-slate-500 block">pH</span>
                    <span className="font-semibold text-[#192A24]">{selectedSoilTest.ph}</span>
                  </div>
                  <div className="bg-white rounded-lg p-2.5 border border-emerald-100">
                    <span className="text-slate-500 block">EC</span>
                    <span className="font-semibold text-[#192A24]">
                      {selectedSoilTest.electricalConductivity}{' '}
                      {selectedSoilTest.nutrientUnits.electricalConductivity}
                    </span>
                  </div>
                  <div className="bg-white rounded-lg p-2.5 border border-emerald-100">
                    <span className="text-slate-500 block">Organic Carbon</span>
                    <span className="font-semibold text-[#192A24]">
                      {selectedSoilTest.organicCarbon}{' '}
                      {selectedSoilTest.nutrientUnits.organicCarbon}
                    </span>
                  </div>
                  <div className="bg-white rounded-lg p-2.5 border border-emerald-100">
                    <span className="text-slate-500 block">Nitrogen (N)</span>
                    <span className="font-semibold text-[#192A24]">
                      {selectedSoilTest.nitrogen} {selectedSoilTest.nutrientUnits.nitrogen}
                    </span>
                  </div>
                  <div className="bg-white rounded-lg p-2.5 border border-emerald-100">
                    <span className="text-slate-500 block">Phosphorus (P)</span>
                    <span className="font-semibold text-[#192A24]">
                      {selectedSoilTest.phosphorus} {selectedSoilTest.nutrientUnits.phosphorus}
                    </span>
                  </div>
                  <div className="bg-white rounded-lg p-2.5 border border-emerald-100">
                    <span className="text-slate-500 block">Potassium (K)</span>
                    <span className="font-semibold text-[#192A24]">
                      {selectedSoilTest.potassium} {selectedSoilTest.nutrientUnits.potassium}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Submit Actions */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 bg-white rounded-2xl border border-[#1B4D3E]/10 shadow-sm p-6">
            <p className="text-xs sm:text-sm text-[#192A24]/70">
              Your crop, symptoms, and optional soil test will be analyzed by AgriShield&apos;s rule-based IPM and organic guidance engine.
            </p>
            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={handleResetForm}
                disabled={isGenerating}
                className="px-4 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold text-[#192A24] hover:bg-slate-50 transition-colors disabled:opacity-60"
              >
                Reset Form
              </button>
              <button
                type="submit"
                disabled={isGenerating}
                className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-[#1B4D3E] hover:bg-[#153d31] text-white text-sm font-semibold shadow-sm transition-colors disabled:opacity-60"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Generating Advisory...
                  </>
                ) : (
                  <>
                    <ClipboardCheck className="w-4 h-4" />
                    Generate Advisory
                  </>
                )}
              </button>
            </div>
          </div>

          {generateError && (
            <div
              role="alert"
              className="rounded-2xl bg-red-50 border border-red-200 p-4 flex items-start gap-3 text-sm text-red-900"
            >
              <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">Unable to Generate Advisory</p>
                <p className="mt-0.5">{generateError}</p>
              </div>
            </div>
          )}
        </form>

        {/* Results Dashboard */}
        {generatedAdvisory && (
          <div id="advisory-results-section" className="scroll-mt-24">
            <AdvisoryResultsDashboard advisory={generatedAdvisory} />
          </div>
        )}

        {/* Retrieve Saved Advisory by ID */}
        <section className="mt-10 bg-white rounded-2xl border border-[#1B4D3E]/10 shadow-sm p-6 sm:p-8">
          <h2 className="text-lg font-bold text-[#192A24]">
            Retrieve a Previously Saved Advisory
          </h2>
          <p className="text-sm text-[#192A24]/70 mt-1 mb-4">
            Enter a saved Advisory ID to reload its structured recommendations and source references from PostgreSQL.
          </p>
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={advisoryLookupId}
              onChange={(e) => setAdvisoryLookupId(e.target.value)}
              placeholder="Paste Advisory ID"
              className="flex-1 rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#192A24] focus:outline-none focus:ring-2 focus:ring-[#1B4D3E]"
            />
            <button
              type="button"
              onClick={handleLookupAdvisoryById}
              disabled={isLookingUpAdvisory}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#6B8E76] hover:bg-[#5b7b65] text-white px-5 py-2.5 text-sm font-semibold transition-colors disabled:opacity-60"
            >
              {isLookingUpAdvisory ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Search className="w-4 h-4" />
              )}
              Load Advisory
            </button>
          </div>
          {advisoryLookupError && (
            <p className="mt-2 text-xs text-red-600 flex items-center gap-1">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              {advisoryLookupError}
            </p>
          )}
        </section>
      </div>
    </div>
  );
};

export default AdvisoryPage;
