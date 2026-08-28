import React, { useState } from "react";
import { Dataset, ExecutiveReport, ChatMessage, MetricCardData } from "../types";
import { 
  FileText, 
  Sparkles, 
  Download, 
  Printer, 
  RefreshCw, 
  CheckCircle2, 
  AlertTriangle, 
  TrendingUp, 
  TrendingDown, 
  Pin, 
  PinOff,
  Edit3,
  Building2,
  Calendar
} from "lucide-react";

interface ExecutiveReportViewProps {
  dataset: Dataset;
  kpis: MetricCardData[];
  executiveReport: ExecutiveReport | null;
  onRefreshReport: () => Promise<void>;
  isGenerating: boolean;
  pinnedInsights: ChatMessage[];
  onUnpinInsight: (id: string) => void;
  onOpenExportModal: () => void;
  customNotes: string;
  onChangeCustomNotes: (notes: string) => void;
}

export const ExecutiveReportView: React.FC<ExecutiveReportViewProps> = ({
  dataset,
  kpis,
  executiveReport,
  onRefreshReport,
  isGenerating,
  pinnedInsights,
  onUnpinInsight,
  onOpenExportModal,
  customNotes,
  onChangeCustomNotes,
}) => {
  const [isEditingNotes, setIsEditingNotes] = useState(false);

  const report = executiveReport || {
    title: `Executive Intelligence Briefing: ${dataset.name}`,
    subtitle: "Quarterly Performance Synthesis & Strategic Growth Opportunities",
    author: "AI Executive Analytics Core",
    generatedDate: new Date().toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    }),
    datasetName: dataset.name,
    executiveSummary: `This executive briefing delivers high-level operational and commercial insights for ${dataset.name}. Core business velocity reflects strong overall momentum with strategic opportunities in unit economic optimization, retention enhancement, and regional scaling.`,
    strategicHighlights: [
      "Top-line expansion trajectory remains strong with disciplined margin preservation.",
      "Customer lifetime value (LTV) outpaces blended acquisition cost by healthy industry multiples.",
      "Identified efficiency gains across primary operating channels.",
    ],
    risksAndWatchouts: [
      "Customer acquisition inflation observed in paid performance marketing channels.",
      "Secondary market cohorts experiencing slightly longer payback cycles.",
    ],
    recommendedInitiatives: [
      "Reallocate 15% of underperforming marketing capital into high-converting enterprise tiers.",
      "Deploy proactive churn mitigation workflows across accounts exhibiting decelerating engagement.",
      "Introduce structured annual billing tiers to accelerate cash collection velocity.",
    ],
    keyDrivers: [
      { name: "Expansion ARR", impact: "+24.5%", direction: "positive" },
      { name: "Organic Pipeline", impact: "+18.2%", direction: "positive" },
      { name: "Gross Churn", impact: "-1.4%", direction: "positive" },
    ],
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white border border-slate-200 rounded-xl p-4 sm:p-5 shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-blue-600" />
            <h2 className="text-lg font-bold text-slate-900 tracking-tight">
              Executive Briefing Document
            </h2>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-blue-50 text-blue-700 border border-blue-200">
              Board Ready
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Auto-synthesized from {dataset.rows.length} live operational metrics
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            id="refresh-executive-report-btn"
            onClick={onRefreshReport}
            disabled={isGenerating}
            className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 transition flex items-center gap-1.5 disabled:opacity-50 shadow-2xs"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isGenerating ? "animate-spin text-blue-600" : "text-slate-500"}`} />
            <span>{isGenerating ? "Synthesizing..." : "Re-Generate Briefing"}</span>
          </button>

          <button
            id="print-report-btn"
            onClick={handlePrint}
            className="px-3 py-2 rounded-lg text-xs font-semibold bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 transition flex items-center gap-1.5 shadow-2xs"
            title="Print or Save as PDF"
          >
            <Printer className="w-3.5 h-3.5 text-slate-500" />
            <span className="hidden sm:inline">Print / PDF</span>
          </button>

          <button
            id="export-offline-html-btn"
            onClick={onOpenExportModal}
            className="px-4 py-2 rounded-lg text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-sm transition flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Offline HTML</span>
          </button>
        </div>
      </div>

      {/* Main Printable Document Card */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-10 shadow-sm space-y-8">
        
        {/* Document Header */}
        <div className="border-b border-slate-200 pb-8 flex flex-col md:flex-row md:items-start justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 text-blue-600 text-xs font-bold uppercase tracking-wider mb-2">
              <Building2 className="w-3.5 h-3.5" />
              <span>{dataset.category} • Enterprise Analytics</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              {report.title}
            </h1>
            <p className="text-sm text-slate-500 mt-1 max-w-2xl">
              {report.subtitle}
            </p>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs text-slate-600 space-y-1.5 shrink-0 min-w-[200px]">
            <div className="flex items-center justify-between gap-4 text-slate-500">
              <span>Date:</span>
              <span className="font-semibold text-slate-800">{report.generatedDate}</span>
            </div>
            <div className="flex items-center justify-between gap-4 text-slate-500">
              <span>Author:</span>
              <span className="font-semibold text-slate-800">{report.author}</span>
            </div>
            <div className="flex items-center justify-between gap-4 text-slate-500">
              <span>Dataset:</span>
              <span className="font-semibold text-blue-600">{dataset.name}</span>
            </div>
          </div>
        </div>

        {/* Executive KPI Summary Strip */}
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
            Core Performance Benchmarks
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {kpis.map((k, i) => (
              <div
                key={i}
                className="bg-slate-50 border border-slate-200 rounded-xl p-3.5"
              >
                <div className="text-[11px] font-semibold text-slate-500 uppercase truncate">
                  {k.label}
                </div>
                <div className="text-xl font-bold text-slate-900 mt-1">
                  {k.value}
                </div>
                <div className="text-[11px] text-emerald-600 mt-1 flex items-center gap-1 font-medium">
                  <TrendingUp className="w-3 h-3" />
                  {k.subtext || "Target met"}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Executive Synthesis */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-blue-600">
            Executive Synthesis & Strategic Narrative
          </h3>
          <p className="text-sm sm:text-base text-slate-800 leading-relaxed bg-slate-50 p-5 rounded-xl border border-slate-200">
            {report.executiveSummary}
          </p>
        </div>

        {/* Highlights & Drivers Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* Strategic Highlights */}
          <div className="bg-blue-50/40 border border-blue-200 rounded-xl p-5">
            <h4 className="text-xs font-bold uppercase tracking-wider text-blue-900 mb-3 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-blue-600" />
              Strategic Growth Highlights
            </h4>
            <ul className="space-y-2.5 text-xs sm:text-sm text-slate-700">
              {report.strategicHighlights.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="text-blue-600 font-bold mt-0.5">✦</span>
                  <span className="leading-normal">{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Key Value Drivers */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-5">
            <h4 className="text-xs font-bold uppercase tracking-wider text-purple-900 mb-3 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-purple-600" />
              Primary Value Drivers
            </h4>
            <div className="divide-y divide-slate-200 text-xs sm:text-sm">
              {report.keyDrivers.map((d, idx) => (
                <div key={idx} className="py-2.5 flex items-center justify-between">
                  <span className="text-slate-700 font-medium">{d.name}</span>
                  <span className="font-bold text-emerald-600">{d.impact}</span>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Risks & Watchouts */}
        <div className="bg-rose-50/50 border border-rose-200 rounded-xl p-5">
          <h4 className="text-xs font-bold uppercase tracking-wider text-rose-900 mb-2.5 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-600" />
            Risks, Headwinds & Watchouts
          </h4>
          <ul className="space-y-2 text-xs sm:text-sm text-slate-700">
            {report.risksAndWatchouts.map((risk, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="text-rose-600 font-bold">•</span>
                <span>{risk}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Recommended Strategic Initiatives */}
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-3">
            Recommended Next-Quarter Strategic Initiatives
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            {report.recommendedInitiatives.map((init, idx) => (
              <div
                key={idx}
                className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-col justify-between"
              >
                <div>
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-blue-100 text-blue-700 mb-2.5 inline-block">
                    Action Plan 0{idx + 1}
                  </span>
                  <p className="text-xs text-slate-700 leading-relaxed">{init}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Pinned Inquiries from Chat Hub */}
        {pinnedInsights.length > 0 && (
          <div className="border-t border-slate-200 pt-6">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 flex items-center gap-2">
                <Pin className="w-3.5 h-3.5 text-amber-500" />
                Pinned Deep-Dive Inquiries ({pinnedInsights.length})
              </h3>
            </div>
            <div className="space-y-3">
              {pinnedInsights.map((msg) => (
                <div
                  key={msg.id}
                  className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs text-slate-700 relative group"
                >
                  <button
                    onClick={() => onUnpinInsight(msg.id)}
                    className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 p-1 text-slate-400 hover:text-rose-600 transition"
                    title="Remove pinned inquiry"
                  >
                    <PinOff className="w-3.5 h-3.5" />
                  </button>
                  <div className="text-[10px] text-slate-400 mb-1">{msg.timestamp}</div>
                  <div className="text-slate-900 mb-2 leading-relaxed">{msg.text}</div>
                  {msg.actionableInsights && (
                    <div className="bg-blue-50/70 p-2.5 rounded-lg border border-blue-200 text-slate-800">
                      <strong className="text-[11px] block mb-1 text-blue-900">Takeaways:</strong>
                      <ul className="list-disc list-inside space-y-0.5 text-[11px]">
                        {msg.actionableInsights.map((a, i) => (
                          <li key={i}>{a}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Custom Executive Annotations */}
        <div className="border-t border-slate-200 pt-6">
          <div className="flex items-center justify-between mb-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-2">
              <Edit3 className="w-3.5 h-3.5 text-blue-600" />
              Executive Annotations & Notes
            </h4>
            <button
              onClick={() => setIsEditingNotes(!isEditingNotes)}
              className="text-xs text-blue-600 hover:text-blue-700 font-semibold"
            >
              {isEditingNotes ? "Done Editing" : "Edit Notes"}
            </button>
          </div>

          {isEditingNotes ? (
            <textarea
              value={customNotes}
              onChange={(e) => onChangeCustomNotes(e.target.value)}
              rows={4}
              placeholder="Add board notes, caveats, or strategic action assignments for the team..."
              className="w-full bg-slate-50 border border-slate-300 rounded-xl p-3 text-xs text-slate-900 focus:outline-none focus:border-blue-600"
            />
          ) : (
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs text-slate-600 italic">
              {customNotes || "No custom annotations added yet. Click 'Edit Notes' to include specific board or team directives."}
            </div>
          )}
        </div>

      </div>

    </div>
  );
};
