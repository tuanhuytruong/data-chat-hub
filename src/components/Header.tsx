import React from "react";
import { Dataset } from "../types";
import { 
  Bot, 
  BarChart3, 
  TableProperties, 
  FileText, 
  Upload, 
  Download, 
  Database,
  Sparkles,
  Search,
  CheckCircle2
} from "lucide-react";

interface HeaderProps {
  datasets: Dataset[];
  selectedDataset: Dataset;
  onSelectDataset: (dataset: Dataset) => void;
  activeTab: "dashboard" | "chat" | "table" | "report";
  onChangeTab: (tab: "dashboard" | "chat" | "table" | "report") => void;
  onOpenUpload: () => void;
  onOpenExport: () => void;
  globalSearch: string;
  onGlobalSearchChange: (val: string) => void;
  hasGeminiKey: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  datasets,
  selectedDataset,
  onSelectDataset,
  activeTab,
  onChangeTab,
  onOpenUpload,
  onOpenExport,
  globalSearch,
  onGlobalSearchChange,
  hasGeminiKey,
}) => {
  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          
          {/* App Brand */}
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-lg bg-blue-600 shadow-sm flex items-center justify-center text-white">
              <BarChart3 className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-base tracking-tight text-slate-900">InsightFlow AI</span>
                <span className="text-[10px] font-bold uppercase tracking-wider bg-blue-50 text-blue-600 border border-blue-200 px-2 py-0.5 rounded-full">
                  Executive BI
                </span>
              </div>
              <p className="text-xs text-slate-500 hidden sm:block">Analytics Strategy & Intelligence Core</p>
            </div>
          </div>

          {/* Navigation Tabs */}
          <nav className="hidden md:flex items-center gap-1 bg-slate-100/80 p-1 rounded-xl border border-slate-200">
            <button
              id="tab-dashboard-btn"
              onClick={() => onChangeTab("dashboard")}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === "dashboard"
                  ? "bg-white text-blue-600 shadow-sm border border-slate-200/80"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-200/60"
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5" />
              Executive Hub
            </button>

            <button
              id="tab-chat-btn"
              onClick={() => onChangeTab("chat")}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === "chat"
                  ? "bg-white text-blue-600 shadow-sm border border-slate-200/80"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-200/60"
              }`}
            >
              <Bot className="w-3.5 h-3.5 text-blue-600" />
              AI Data Chat
              <span className="flex h-1.5 w-1.5 rounded-full bg-blue-600 animate-pulse" />
            </button>

            <button
              id="tab-table-btn"
              onClick={() => onChangeTab("table")}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === "table"
                  ? "bg-white text-blue-600 shadow-sm border border-slate-200/80"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-200/60"
              }`}
            >
              <TableProperties className="w-3.5 h-3.5" />
              Deep Dive Lab
            </button>

            <button
              id="tab-report-btn"
              onClick={() => onChangeTab("report")}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === "report"
                  ? "bg-white text-blue-600 shadow-sm border border-slate-200/80"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-200/60"
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              Custom Reports
            </button>
          </nav>

          {/* Dataset Selector & Quick Actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            
            {/* Dataset Dropdown */}
            <div className="relative flex items-center">
              <div className="flex items-center bg-slate-50 border border-slate-200 hover:border-slate-300 rounded-lg px-2.5 py-1.5 text-xs text-slate-800 gap-2 shadow-2xs">
                <Database className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                <select
                  id="dataset-select-dropdown"
                  value={selectedDataset.id}
                  onChange={(e) => {
                    const found = datasets.find((d) => d.id === e.target.value);
                    if (found) onSelectDataset(found);
                  }}
                  aria-label="Select Dataset"
                  className="bg-transparent text-slate-800 text-xs font-medium focus:outline-none cursor-pointer pr-1"
                >
                  {datasets.map((d) => (
                    <option key={d.id} value={d.id} className="bg-white text-slate-800">
                      {d.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Upload Button */}
            <button
              id="upload-data-btn"
              onClick={onOpenUpload}
              title="Upload CSV or JSON Dataset"
              className="p-1.5 sm:px-3 sm:py-1.5 rounded-lg text-xs font-medium text-slate-700 bg-white hover:bg-slate-50 hover:text-slate-900 border border-slate-300 shadow-2xs transition flex items-center gap-1.5"
            >
              <Upload className="w-3.5 h-3.5 text-slate-600" />
              <span className="hidden sm:inline">Import</span>
            </button>

            {/* HTML Export Button */}
            <button
              id="export-report-btn"
              onClick={onOpenExport}
              title="Export Standalone Offline HTML Report"
              className="px-3.5 py-1.5 rounded-lg text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 shadow-sm transition flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Export HTML</span>
            </button>

          </div>
        </div>
      </div>

      {/* Mobile navigation tab strip */}
      <div className="flex md:hidden border-t border-slate-200 px-2 py-1.5 gap-1 bg-slate-50 overflow-x-auto">
        <button
          onClick={() => onChangeTab("dashboard")}
          className={`flex items-center gap-1 px-3 py-1 rounded-md text-xs font-medium shrink-0 ${
            activeTab === "dashboard" ? "bg-blue-600 text-white font-semibold shadow-xs" : "text-slate-600"
          }`}
        >
          <BarChart3 className="w-3 h-3" /> Hub
        </button>
        <button
          onClick={() => onChangeTab("chat")}
          className={`flex items-center gap-1 px-3 py-1 rounded-md text-xs font-medium shrink-0 ${
            activeTab === "chat" ? "bg-blue-600 text-white font-semibold shadow-xs" : "text-slate-600"
          }`}
        >
          <Bot className="w-3 h-3" /> Chat
        </button>
        <button
          onClick={() => onChangeTab("table")}
          className={`flex items-center gap-1 px-3 py-1 rounded-md text-xs font-medium shrink-0 ${
            activeTab === "table" ? "bg-blue-600 text-white font-semibold shadow-xs" : "text-slate-600"
          }`}
        >
          <TableProperties className="w-3 h-3" /> Lab
        </button>
        <button
          onClick={() => onChangeTab("report")}
          className={`flex items-center gap-1 px-3 py-1 rounded-md text-xs font-medium shrink-0 ${
            activeTab === "report" ? "bg-blue-600 text-white font-semibold shadow-xs" : "text-slate-600"
          }`}
        >
          <FileText className="w-3 h-3" /> Reports
        </button>
      </div>
    </header>
  );
};
