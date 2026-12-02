import React, { useRef, useState } from 'react';
import {
  Upload,
  FileText,
  Image as ImageIcon,
  Trash2,
  RefreshCw,
  AlertCircle,
  Info,
} from 'lucide-react';
import { SelectedReportFile } from '../../types/soilTest';
import { formatFileSize, validateReportFile } from '../../data/soilTestFields';

interface SoilReportUploadProps {
  selectedFile: SelectedReportFile | null;
  onSelectFile: (file: SelectedReportFile | null) => void;
}

export const SoilReportUpload: React.FC<SoilReportUploadProps> = ({
  selectedFile,
  onSelectFile,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const handleFileCandidate = (file: File | undefined): void => {
    if (!file) return;

    const validationError = validateReportFile(file);
    if (validationError) {
      setUploadError(validationError);
      return;
    }

    const extension = file.name.split('.').pop()?.toUpperCase() ?? 'FILE';
    setUploadError(null);
    onSelectFile({
      name: file.name,
      size: file.size,
      type: file.type,
      extension,
      rawFile: file,
    });
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
    const file = e.target.files?.[0];
    handleFileCandidate(file);
    e.target.value = '';
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>): void => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>): void => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>): void => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    handleFileCandidate(file);
  };

  const openFilePicker = (): void => {
    fileInputRef.current?.click();
  };

  const handleRemoveFile = (): void => {
    setUploadError(null);
    onSelectFile(null);
  };

  const isPdf = selectedFile?.extension === 'PDF';

  return (
    <section
      id="upload-report"
      aria-labelledby="upload-report-heading"
      className="bg-white rounded-2xl p-6 sm:p-8 border border-[#E6E2D8] shadow-sm space-y-5 scroll-mt-24"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <span className="text-xs font-bold tracking-wider text-[#6B8E76] uppercase block mb-1">
            Option 1 • Report File
          </span>
          <h2
            id="upload-report-heading"
            className="text-xl sm:text-2xl font-bold text-[#1B4D3E]"
          >
            Upload Soil Report
          </h2>
          <p className="text-sm text-[#5A6B63] mt-1">
            Attach a copy of your laboratory soil health card or report to save alongside your manual values.
          </p>
        </div>
        <span className="text-xs font-medium text-[#5A6B63] bg-[#FAF8F2] px-3 py-1 rounded-lg border border-[#E6E2D8]">
          Optional
        </span>
      </div>

      {/* HIDDEN FILE INPUT */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
        onChange={handleInputChange}
        aria-label="Choose soil test report file"
        className="hidden"
      />

      {/* DROPZONE OR SELECTED FILE DISPLAY */}
      {!selectedFile ? (
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`rounded-2xl border-2 border-dashed p-8 sm:p-10 text-center transition-colors ${
            isDragging
              ? 'border-[#1B4D3E] bg-emerald-50/40'
              : 'border-[#E6E2D8] bg-[#FAF8F2] hover:border-[#6B8E76]'
          }`}
        >
          <div className="w-12 h-12 rounded-xl bg-white border border-[#E6E2D8] text-[#1B4D3E] flex items-center justify-center mx-auto mb-4 shadow-sm">
            <Upload className="w-5 h-5" />
          </div>
          <p className="text-sm sm:text-base font-semibold text-[#1B4D3E] mb-1">
            Drag and drop your soil report here, or browse from your device
          </p>
          <p className="text-xs text-[#5A6B63] mb-5">
            Supported formats: PDF, JPG, JPEG, PNG • Maximum file size: 5 MB
          </p>
          <button
            type="button"
            onClick={openFilePicker}
            className="inline-flex items-center gap-2 bg-[#1B4D3E] hover:bg-[#143B30] text-white text-xs sm:text-sm font-medium px-5 py-2.5 rounded-xl transition shadow-sm"
          >
            <Upload className="w-4 h-4" />
            <span>Choose Report File</span>
          </button>
        </div>
      ) : (
        <div className="rounded-2xl border border-[#6B8E76] bg-[#FAF8F2] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3.5 min-w-0">
            <div className="w-11 h-11 rounded-xl bg-white border border-[#E6E2D8] text-[#1B4D3E] flex items-center justify-center shrink-0">
              {isPdf ? (
                <FileText className="w-5 h-5" />
              ) : (
                <ImageIcon className="w-5 h-5" />
              )}
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-bold text-[#1B4D3E] truncate max-w-[240px] sm:max-w-sm">
                  {selectedFile.name}
                </span>
                <span className="text-[11px] font-semibold bg-white text-[#1B4D3E] px-2 py-0.5 rounded-md border border-[#E6E2D8]">
                  {selectedFile.extension}
                </span>
              </div>
              <p className="text-xs text-[#5A6B63] mt-0.5">
                File size: {formatFileSize(selectedFile.size)} • Ready to upload when you submit
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={openFilePicker}
              className="inline-flex items-center gap-1.5 bg-white hover:bg-stone-50 text-[#1B4D3E] border border-[#E6E2D8] text-xs font-medium px-3.5 py-2 rounded-xl transition"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Replace</span>
            </button>
            <button
              type="button"
              onClick={handleRemoveFile}
              className="inline-flex items-center gap-1.5 bg-white hover:bg-red-50 text-red-700 border border-[#E6E2D8] hover:border-red-200 text-xs font-medium px-3.5 py-2 rounded-xl transition"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Remove</span>
            </button>
          </div>
        </div>
      )}

      {/* VALIDATION ERROR MESSAGE */}
      {uploadError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 p-4 rounded-xl bg-red-50 border border-red-200 text-xs sm:text-sm text-red-800"
        >
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
          <span>{uploadError}</span>
        </div>
      )}

      {/* HONEST OCR NOTICE */}
      <div className="flex items-start gap-2.5 p-4 rounded-xl bg-[#FAF8F2] border border-[#E6E2D8] text-xs text-[#5A6B63] leading-relaxed">
        <Info className="w-4 h-4 text-[#6B8E76] shrink-0 mt-0.5" />
        <p>
          <strong className="text-[#192A24]">Report Upload Note:</strong> Automatic report scanning (OCR) is not active yet. Selected files are securely uploaded when you submit the form, and you should enter your laboratory measurements and exact units below.
        </p>
      </div>
    </section>
  );
};

export default SoilReportUpload;
