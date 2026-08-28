import React, { useState, useMemo } from "react";
import { Dataset, MetricCardData, ExecutiveReport, ChatMessage } from "../types";
import { 
  generateStandaloneHtmlReport, 
  downloadHtmlReport, 
  HtmlExportPayload 
} from "../utils/htmlExporter";
import { computeGroupedData } from "../utils/dataAnalytics";
import { 
  Download, 
  X, 
  Eye, 
  Check, 
  FileCode, 
  Sparkles, 
  Settings2, 
  Layers,
  Globe,
  WifiOff
} from "lucide-react";

interface HtmlExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  dataset: Dataset;
  kpis: MetricCardData[];
  executiveReport: ExecutiveReport | null;
  pinnedInsights: ChatMessage[];
}

export const HtmlExportModal: React.FC<HtmlExportModalProps> = ({
  isOpen,
  onClose,
  dataset,
  kpis,
  executiveReport,
  pinnedInsights,
}) => {
  const [title, setTitle] = useState(`${dataset.name} - Executive Briefing`);
  const [subtitle, setSubtitle] = useState("Offline Executive Analytics Report & Strategic Deep-Dive");
  const [author, setAuthor] = useState("AI Executive Analytics Hub");
  const [previewTab, setPreviewTab] = useState<"settings" | "preview">("settings");
  const [isDownloaded, setIsDownloaded] = useState(false);

  // Compute chart summary for the offline HTML export
  const chartSummary = useMemo(() => {
    const numCol = dataset.primaryValueColumn || dataset.columns.find((c) => c.type === "number")?.key || "";
    const catCol = dataset.categoryColumn || dataset.columns.find((c) => c.type === "string")?.key || "";
    const dateCol = dataset.dateColumn || dataset.columns.find((c) => c.type === "string")?.key || "";

    const charts = [];
    if (catCol && numCol) {
      charts.push({
        title: `Performance Breakdown by ${catCol}`,
        type: "bar",
        data: computeGroupedData(dataset, catCol, numCol, "sum").slice(0, 6),
      });
    }

    if (dateCol && numCol) {
      charts.push({
        title: `Time-Series Trajectory (${numCol})`,
        type: "line",
        data: dataset.rows.slice(0, 8).map((r) => ({
          name: String(r[dateCol] || "P"),
          value: Number(r[numCol]) || 0,
        })),
      });
    }

    return charts;
  }, [dataset]);

  const exportPayload: HtmlExportPayload = {
    reportTitle: title,
    subtitle,
    author,
    dataset,
    kpis,
    executiveReport,
    pinnedInsights,
    chartSummary,
  };

  const htmlContent = useMemo(() => {
    return generateStandaloneHtmlReport(exportPayload);
  }, [exportPayload]);

  if (!isOpen) return null;

  const handleDownload = () => {
    downloadHtmlReport(exportPayload);
    setIsDownloaded(true);
    setTimeout(() => setIsDownloaded(false), 3000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
      <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden shadow-2xl">
        
        {/* Modal Header */}
        <div className="p-5 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-blue-50 border border-blue-200 text-blue-600">
              <FileCode className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-slate-900 tracking-tight">
                  Export Standalone HTML Report
                </h3>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1">
                  <WifiOff className="w-3 h-3" />
                  100% Offline Ready
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Generates a zero-dependency self-contained HTML file viewable anywhere without internet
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

        {/* Tab Toggle */}
        <div className="flex border-b border-slate-200 px-5 pt-3 gap-2 bg-slate-50/50">
          <button
            onClick={() => setPreviewTab("settings")}
            className={`pb-2.5 px-3 text-xs font-semibold border-b-2 flex items-center gap-1.5 transition ${
              previewTab === "settings"
                ? "border-blue-600 text-blue-600"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            <Settings2 className="w-3.5 h-3.5" />
            Report Metadata & Sections
          </button>
          <button
            onClick={() => setPreviewTab("preview")}
            className={`pb-2.5 px-3 text-xs font-semibold border-b-2 flex items-center gap-1.5 transition ${
              previewTab === "preview"
                ? "border-blue-600 text-blue-600"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            Live HTML Sandbox Preview
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-6 bg-[#F8FAFC]">
          {previewTab === "settings" ? (
            <div className="space-y-6 max-w-2xl mx-auto">
              
              {/* Form Fields */}
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    Report Title
                  </label>
                  <input
                    id="export-title-input"
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 shadow-2xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    Subtitle / Scope
                  </label>
                  <input
                    id="export-subtitle-input"
                    type="text"
                    value={subtitle}
                    onChange={(e) => setSubtitle(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 shadow-2xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    Author / Department
                  </label>
                  <input
                    id="export-author-input"
                    type="text"
                    value={author}
                    onChange={(e) => setAuthor(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 shadow-2xs"
                  />
                </div>
              </div>

              {/* Offline Highlights box */}
              <div className="bg-blue-50/60 border border-blue-200 rounded-xl p-4 text-xs text-slate-700">
                <div className="font-bold text-blue-900 mb-1 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                  What is included in the Standalone HTML Package:
                </div>
                <ul className="space-y-1.5 text-slate-600 mt-2">
                  <li className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Executive KPI cards with calculated metrics and growth deltas</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span>AI Executive Briefing, Strategic Highlights & Value Drivers</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span>High-fidelity responsive visual bar charts and period breakdowns</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Data deep-dive table with top 15 records and formatted data types</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Clean print stylesheets for instant 1-click PDF export via browser</span>
                  </li>
                </ul>
              </div>

            </div>
          ) : (
            <div className="h-[460px] w-full rounded-xl overflow-hidden border border-slate-200 bg-white shadow-xs">
              <iframe
                title="Standalone HTML Report Preview"
                srcDoc={htmlContent}
                className="w-full h-full border-0"
                sandbox="allow-same-origin"
              />
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-5 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-4">
          <div className="text-xs text-slate-500">
            Output format: <span className="text-blue-600 font-semibold font-mono">.html</span> (Single Self-Contained File)
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition"
            >
              Close
            </button>

            <button
              id="confirm-download-html-btn"
              onClick={handleDownload}
              className="px-5 py-2.5 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-sm transition flex items-center gap-2 cursor-pointer"
            >
              {isDownloaded ? (
                <>
                  <Check className="w-4 h-4 text-emerald-300" />
                  <span>Report Downloaded!</span>
                </>
              ) : (
                <>
                  <Download className="w-4 h-4" />
                  <span>Download Offline HTML (.html)</span>
                </>
              )}
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
