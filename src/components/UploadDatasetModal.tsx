import React, { useState, useRef } from "react";
import { Dataset } from "../types";
import { parseUploadedContent } from "../utils/dataAnalytics";
import { Upload, X, FileText, CheckCircle2, AlertCircle, FileSpreadsheet } from "lucide-react";

interface UploadDatasetModalProps {
  isOpen: boolean;
  onClose: () => void;
  onDatasetUploaded: (dataset: Dataset) => void;
}

export const UploadDatasetModal: React.FC<UploadDatasetModalProps> = ({
  isOpen,
  onClose,
  onDatasetUploaded,
}) => {
  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [previewDataset, setPreviewDataset] = useState<Dataset | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  if (!isOpen) return null;

  const handleFileProcess = (file: File) => {
    setError(null);
    const fileName = file.name;
    const isJson = fileName.endsWith(".json");
    const isCsv = fileName.endsWith(".csv");

    if (!isJson && !isCsv) {
      setError("Please upload a valid .csv or .json file.");
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const text = e.target?.result as string;
        const parsed = parseUploadedContent(fileName, text, isJson ? "json" : "csv");
        setPreviewDataset(parsed);
      } catch (err: any) {
        setError(err.message || "Failed to parse file.");
      }
    };
    reader.readAsText(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileProcess(e.dataTransfer.files[0]);
    }
  };

  const handleConfirm = () => {
    if (previewDataset) {
      onDatasetUploaded(previewDataset);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
      <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl">
        
        {/* Modal Header */}
        <div className="p-5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-blue-50 border border-blue-200 text-blue-600">
              <Upload className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 tracking-tight">
                Import Analytics Dataset
              </h3>
              <p className="text-xs text-slate-500">
                Upload custom CSV or JSON files to run AI inquiries and generate reports
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-5 bg-[#F8FAFC]">
          
          {/* Drag and drop zone */}
          {!previewDataset ? (
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragActive(true);
              }}
              onDragLeave={() => setDragActive(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition flex flex-col items-center justify-center gap-3 ${
                dragActive
                  ? "border-blue-500 bg-blue-50/50"
                  : "border-slate-300 hover:border-blue-500 bg-white shadow-2xs"
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv,.json"
                className="hidden"
                onChange={(e) => {
                  if (e.target.files && e.target.files[0]) {
                    handleFileProcess(e.target.files[0]);
                  }
                }}
              />

              <div className="w-12 h-12 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600 shadow-xs">
                <FileSpreadsheet className="w-6 h-6" />
              </div>

              <div>
                <div className="text-sm font-bold text-slate-900 mb-1">
                  Click to browse or drag & drop file
                </div>
                <p className="text-xs text-slate-500">
                  Supports CSV or JSON (structured rows with headers)
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Success summary badge */}
              <div className="p-4 rounded-xl bg-white border border-slate-200 flex items-start justify-between gap-3 shadow-xs">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-sm font-bold text-slate-900">
                      {previewDataset.name}
                    </h4>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Detected {previewDataset.rows.length} rows and {previewDataset.columns.length} columns
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => setPreviewDataset(null)}
                  className="text-xs text-blue-600 hover:text-blue-700 font-semibold"
                >
                  Choose Different File
                </button>
              </div>

              {/* Column Schema Pills */}
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-slate-600 block mb-2">
                  Inferred Column Schema:
                </span>
                <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto p-1">
                  {previewDataset.columns.map((c) => (
                    <span
                      key={c.key}
                      className="px-2.5 py-1 rounded-lg text-xs bg-white text-slate-700 border border-slate-200 flex items-center gap-1.5 shadow-2xs"
                    >
                      <span className="font-medium text-slate-900">{c.label}</span>
                      <span className="text-[10px] text-blue-600 uppercase font-mono">
                        ({c.type})
                      </span>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Error display */}
          {error && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-800 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{error}</span>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-5 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:text-slate-900 transition"
          >
            Cancel
          </button>

          {previewDataset && (
            <button
              id="confirm-import-dataset-btn"
              onClick={handleConfirm}
              className="px-5 py-2 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-sm transition flex items-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Load into Data Hub</span>
            </button>
          )}
        </div>

      </div>
    </div>
  );
};
