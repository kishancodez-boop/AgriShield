import React, { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  Camera,
  Clock,
  Image as ImageIcon,
  Info,
  Loader2,
  RefreshCw,
  ScanSearch,
  Trash2,
  Upload,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  analyzeAgriculturalImage,
  fetchImageAnalysisById,
  fetchRecentImageAnalyses,
} from '../services/imageAnalysisApi';
import { SavedImageAnalysisRecord } from '../types/imageAnalysis';
import ImageAnalysisResults from '../components/imageAnalyzer/ImageAnalysisResults';

const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB
const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
]);
const ALLOWED_EXTENSIONS = new Set(['jpg', 'jpeg', 'png', 'webp']);

const formatBytes = (bytes: number): string => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

const validateSelectedImage = (file: File): string | null => {
  const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
  if (!ALLOWED_EXTENSIONS.has(ext) || !ALLOWED_MIME_TYPES.has(file.type)) {
    return 'Unsupported image format. Please choose a JPG, JPEG, PNG, or WEBP image.';
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return 'Selected image exceeds the 5 MB file size limit. Please choose a smaller file.';
  }
  if (file.size === 0) {
    return 'Selected image file is empty. Please choose a valid agricultural photo.';
  }
  return null;
};

export const ImageAnalyzerPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const { isAuthenticated } = useAuth();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [fileError, setFileError] = useState<string | null>(null);

  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [analysisRecord, setAnalysisRecord] =
    useState<SavedImageAnalysisRecord | null>(null);

  const [recentRecords, setRecentRecords] = useState<SavedImageAnalysisRecord[]>(
    []
  );
  const [isLoadingHistory, setIsLoadingHistory] = useState<boolean>(false);

  // Manage object URL lifecycle safely
  useEffect(() => {
    if (!selectedFile) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(selectedFile);
    setPreviewUrl(url);
    return () => {
      URL.revokeObjectURL(url);
    };
  }, [selectedFile]);

  // Load recent image analysis history for current user/guest session
  useEffect(() => {
    let isCancelled = false;
    setIsLoadingHistory(true);

    fetchRecentImageAnalyses()
      .then((items) => {
        if (!isCancelled) {
          setRecentRecords(items);
        }
      })
      .catch(() => {
        if (!isCancelled) {
          setRecentRecords([]);
        }
      })
      .finally(() => {
        if (!isCancelled) {
          setIsLoadingHistory(false);
        }
      });

    return () => {
      isCancelled = true;
    };
  }, [isAuthenticated]);

  // Load deep-linked saved analysis when ?analysisId=... is present
  useEffect(() => {
    const queryId = searchParams.get('analysisId')?.trim();
    if (!queryId) return;

    let isCancelled = false;
    setAnalysisError(null);

    fetchImageAnalysisById(queryId)
      .then((record) => {
        if (!isCancelled) {
          setAnalysisRecord(record);
        }
      })
      .catch((err) => {
        if (!isCancelled) {
          setAnalysisError(
            err instanceof Error
              ? err.message
              : 'Unable to load requested image analysis record.'
          );
        }
      });

    return () => {
      isCancelled = true;
    };
  }, [searchParams]);

  const handleCandidateFile = (file: File | undefined): void => {
    if (!file) return;

    const validationMsg = validateSelectedImage(file);
    if (validationMsg) {
      setFileError(validationMsg);
      return;
    }

    // Store preview ONLY; do not send to AI until user clicks Analyse Image
    setFileError(null);
    setAnalysisError(null);
    setAnalysisRecord(null);
    setSelectedFile(file);
  };

  const handleFileInputChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ): void => {
    handleCandidateFile(e.target.files?.[0]);
    e.target.value = '';
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>): void => {
    e.preventDefault();
    setIsDragging(false);
    handleCandidateFile(e.dataTransfer.files?.[0]);
  };

  const handleRemoveImage = (): void => {
    setSelectedFile(null);
    setFileError(null);
    setAnalysisError(null);
    setAnalysisRecord(null);
  };

  const handleAnalyzeClick = async (): Promise<void> => {
    if (!selectedFile || isAnalyzing) return;

    setIsAnalyzing(true);
    setAnalysisError(null);

    try {
      const saved = await analyzeAgriculturalImage(selectedFile);
      setAnalysisRecord(saved);
      setRecentRecords((prev) => [
        saved,
        ...prev.filter((item) => item.id !== saved.id),
      ]);
    } catch (err) {
      setAnalysisRecord(null);
      setAnalysisError(
        err instanceof Error
          ? err.message
          : 'Failed to analyze image. Please check backend server and AI configuration.'
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="bg-[#FAF8F2] min-h-screen pb-20">
      {/* HEADER BANNER */}
      <section className="bg-[#1B4D3E] text-white py-12 sm:py-14 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-emerald-100 text-xs font-semibold uppercase tracking-wider mb-4">
            <ScanSearch className="w-3.5 h-3.5 text-[#84CC16]" />
            Vision-Assisted Field Inspection
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight mb-3">
            AI Smart Image Analyzer
          </h1>
          <p className="text-emerald-100/90 text-base sm:text-lg max-w-3xl leading-relaxed">
            Upload a single crop, leaf, pest, soil-stress, or pesticide label photograph. AgriShield automatically classifies what is visible and pairs AI visual clues with safe IPM and organic alternatives.
          </p>
        </div>
      </section>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6 space-y-8">
        {/* UPLOAD & PREVIEW CARD */}
        <section className="bg-white rounded-2xl border border-[#E6E2D8] shadow-sm p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold text-[#173D32]">
                Upload Agricultural Image
              </h2>
              <p className="text-sm text-[#5A6B63] mt-1">
                Supported formats: JPG, JPEG, PNG, WEBP • Maximum size: 5 MB
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1B4D3E] bg-[#FAF8F2] border border-[#E6E2D8] px-3 py-1.5 rounded-full">
              <Camera className="w-3.5 h-3.5 text-[#6B8E76]" />
              Automatic Category Detection
            </span>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
            onChange={handleFileInputChange}
            aria-label="Browse agricultural image file"
            className="hidden"
          />

          {!selectedFile ? (
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={(e) => {
                e.preventDefault();
                setIsDragging(false);
              }}
              onDrop={handleDrop}
              className={`rounded-2xl border-2 border-dashed p-8 sm:p-12 text-center transition-colors ${
                isDragging
                  ? 'border-[#1B4D3E] bg-emerald-50/40'
                  : 'border-[#E6E2D8] bg-[#FAF8F2] hover:border-[#6B8E76]'
              }`}
            >
              <div className="w-14 h-14 rounded-2xl bg-white border border-[#E6E2D8] text-[#1B4D3E] flex items-center justify-center mx-auto mb-4 shadow-sm">
                <Upload className="w-6 h-6" />
              </div>
              <p className="text-base font-bold text-[#173D32] mb-1">
                Drag and drop an agricultural photo here, or browse your device
              </p>
              <p className="text-xs sm:text-sm text-[#5A6B63] max-w-md mx-auto mb-5">
                Include clear lighting focused on the plant leaf, insect, damage symptom, or product label. No manual category selection is needed.
              </p>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-2 bg-[#1B4D3E] hover:bg-[#143B30] text-white text-sm font-semibold px-6 py-3 rounded-xl transition shadow-sm"
              >
                <ImageIcon className="w-4 h-4" />
                <span>Browse Image</span>
              </button>
            </div>
          ) : (
            <div className="rounded-2xl border border-[#E6E2D8] bg-[#FAF8F2] p-5 sm:p-6 space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                {/* IMAGE PREVIEW */}
                <div className="md:col-span-5">
                  <div className="rounded-xl overflow-hidden border border-[#E6E2D8] bg-white aspect-[4/3] flex items-center justify-center">
                    {previewUrl && (
                      <img
                        src={previewUrl}
                        alt={`Preview of ${selectedFile.name}`}
                        className="w-full h-full object-contain bg-stone-100"
                      />
                    )}
                  </div>
                </div>

                {/* FILE DETAILS & ACTIONS */}
                <div className="md:col-span-7 space-y-4 min-w-0">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-[#6B8E76] block mb-1">
                      Ready for Analysis
                    </span>
                    <p className="text-base font-bold text-[#192A24] break-all">
                      {selectedFile.name}
                    </p>
                    <p className="text-xs text-[#5A6B63] mt-1">
                      {selectedFile.type} • {formatBytes(selectedFile.size)}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={isAnalyzing}
                      className="inline-flex items-center gap-1.5 bg-white hover:bg-stone-50 text-[#1B4D3E] border border-[#E6E2D8] text-xs sm:text-sm font-semibold px-4 py-2.5 rounded-xl transition disabled:opacity-50"
                    >
                      <RefreshCw className="w-4 h-4" />
                      <span>Replace Image</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleRemoveImage}
                      disabled={isAnalyzing}
                      className="inline-flex items-center gap-1.5 bg-white hover:bg-red-50 text-red-700 border border-[#E6E2D8] hover:border-red-200 text-xs sm:text-sm font-semibold px-4 py-2.5 rounded-xl transition disabled:opacity-50"
                    >
                      <Trash2 className="w-4 h-4" />
                      <span>Remove Image</span>
                    </button>
                  </div>

                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={() => void handleAnalyzeClick()}
                      disabled={isAnalyzing}
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#1B4D3E] hover:bg-[#143B30] text-white text-sm sm:text-base font-semibold px-7 py-3.5 rounded-xl transition shadow-sm disabled:opacity-60"
                    >
                      {isAnalyzing ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Analyzing Image...</span>
                        </>
                      ) : (
                        <>
                          <ScanSearch className="w-4 h-4 text-[#84CC16]" />
                          <span>Analyse Image</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* FILE VALIDATION ERROR */}
          {fileError && (
            <div
              role="alert"
              className="rounded-xl bg-red-50 border border-red-200 p-4 flex items-start gap-2.5 text-sm text-red-900"
            >
              <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
              <span>{fileError}</span>
            </div>
          )}

          {/* SERVER / AI PROVIDER ERROR */}
          {analysisError && (
            <div
              role="alert"
              className="rounded-xl bg-red-50 border border-red-200 p-4 flex items-start gap-2.5 text-sm text-red-900"
            >
              <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">Image Analysis Could Not Complete</p>
                <p className="mt-1 leading-relaxed">{analysisError}</p>
              </div>
            </div>
          )}

          {/* PRIVACY & SCIENTIFIC SCOPE NOTE */}
          <div className="rounded-xl bg-[#FAF8F2] border border-[#E6E2D8] p-4 flex items-start gap-2.5 text-xs text-[#5A6B63] leading-relaxed">
            <Info className="w-4 h-4 text-[#6B8E76] shrink-0 mt-0.5" />
            <p>
              <strong className="text-[#192A24]">Visual Screening Only:</strong>{' '}
              Uploaded photos are analyzed temporarily on the backend and are not kept permanently on disk. Visual analysis assists with field observation and does not replace laboratory diagnostics or local Krishi Vigyan Kendra (KVK) inspection.
            </p>
          </div>
        </section>

        {/* STRUCTURED 9-SECTION RESULTS DASHBOARD */}
        {analysisRecord && <ImageAnalysisResults record={analysisRecord} />}

        {/* RECENT IMAGE ANALYSES HISTORY */}
        <section className="bg-white rounded-2xl border border-[#E6E2D8] shadow-sm p-6 sm:p-8 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-[#173D32]">
                Recent Image Analyses
              </h2>
              <p className="text-xs sm:text-sm text-[#5A6B63] mt-0.5">
                {isAuthenticated
                  ? 'Recent visual inspections saved to your farmer account.'
                  : 'Recent guest session visual analyses.'}
              </p>
            </div>
            {isLoadingHistory && (
              <Loader2 className="w-4 h-4 animate-spin text-[#1B4D3E]" />
            )}
          </div>

          {recentRecords.length === 0 ? (
            <p className="text-sm text-[#5A6B63] rounded-xl bg-[#FAF8F2] border border-[#E6E2D8] p-4">
              No saved image analyses found yet. Upload an agricultural image above and click Analyse Image to begin.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {recentRecords.slice(0, 6).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setAnalysisRecord(item);
                    setAnalysisError(null);
                  }}
                  className="text-left rounded-xl bg-[#FAF8F2] hover:bg-emerald-50/40 border border-[#E6E2D8] hover:border-[#6B8E76] p-4 transition-colors space-y-1.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#1B4D3E]">
                      {item.imageCategory.replace(/_/g, ' ')}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] text-[#5A6B63]">
                      <Clock className="w-3 h-3" />
                      {new Date(item.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-sm font-semibold text-[#192A24] truncate">
                    {item.identification}
                  </p>
                  <p className="text-xs text-[#5A6B63]">
                    Confidence: {item.confidenceLevel.replace(/_/g, ' ')}
                  </p>
                </button>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default ImageAnalyzerPage;
