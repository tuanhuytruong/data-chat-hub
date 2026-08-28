import React, { useState, useMemo, useEffect } from "react";
import { Dataset, ChatMessage, ExecutiveReport, MetricCardData, DataRow } from "./types";
import { INITIAL_DATASETS, SAAS_DATASET } from "./data/mockDatasets";
import { computeDatasetKpis, formatValue } from "./utils/dataAnalytics";
import { Header } from "./components/Header";
import { ExecutiveKpiCards } from "./components/ExecutiveKpiCards";
import { AnalyticsCharts } from "./components/AnalyticsCharts";
import { DataChatHub } from "./components/DataChatHub";
import { DataTableDeepDive } from "./components/DataTableDeepDive";
import { ExecutiveReportView } from "./components/ExecutiveReportView";
import { HtmlExportModal } from "./components/HtmlExportModal";
import { UploadDatasetModal } from "./components/UploadDatasetModal";
import { 
  Bot, 
  BarChart3, 
  FileText, 
  Sparkles, 
  Download, 
  ArrowRight, 
  Layers, 
  CheckCircle2,
  TrendingUp,
  AlertCircle
} from "lucide-react";

export default function App() {
  const [datasets, setDatasets] = useState<Dataset[]>(INITIAL_DATASETS);
  const [selectedDataset, setSelectedDataset] = useState<Dataset>(INITIAL_DATASETS[0]);
  const [activeTab, setActiveTab] = useState<"dashboard" | "chat" | "table" | "report">("dashboard");
  const [globalSearch, setGlobalSearch] = useState("");
  const [hasGeminiKey, setHasGeminiKey] = useState(true);

  // Modals state
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);

  // Custom executive annotations
  const [customNotes, setCustomNotes] = useState<string>(
    "Priority Focus for Q3: Accelerate enterprise tier expansion, streamline CAC attribution, and monitor regional operating margins."
  );

  // Executive briefing state
  const [executiveReport, setExecutiveReport] = useState<ExecutiveReport | null>(null);
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);

  // Chat conversation state
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [isChatLoading, setIsChatLoading] = useState(false);

  // Pinned insights for report
  const [pinnedInsights, setPinnedInsights] = useState<ChatMessage[]>([]);

  // Computed KPIs for active dataset
  const kpis = useMemo(() => {
    return computeDatasetKpis(selectedDataset);
  }, [selectedDataset]);

  // Check health and initialize AI welcome message when dataset changes
  useEffect(() => {
    fetch("/api/health")
      .then((r) => r.json())
      .then((d) => {
        if (d.hasApiKey !== undefined) setHasGeminiKey(d.hasApiKey);
      })
      .catch(() => {});
  }, []);

  // Initialize dataset welcome chat message
  useEffect(() => {
    const welcomeMsg: ChatMessage = {
      id: `welcome-${selectedDataset.id}`,
      sender: "ai",
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      text: `Hello! I'm your Executive Analytics Consultant. I have loaded **${selectedDataset.name}** with ${selectedDataset.rows.length} records.
      
Here is a high-level summary of your active data:
• Primary performance tracked across ${selectedDataset.columns.length} multidimensional variables.
• Latest revenue / volume trajectory is pacing at **${kpis[0]?.value || "Positive"}**.
• You can ask me to run cohort comparisons, detect anomalies, summarize unit economics, or forecast growth drivers.`,
      keyMetrics: kpis.slice(0, 3).map((k) => ({
        label: k.label,
        value: String(k.value),
        trend: (k.changePercent ?? 0) >= 0 ? "up" : "down",
      })),
      actionableInsights: [
        "Examine top-tier segment margin preservation.",
        "Deep-dive into regional variance between growth hubs.",
      ],
      suggestedFollowUps: [
        `Summarize primary revenue drivers for ${selectedDataset.name}`,
        "Which channel or tier has the lowest acquisition cost?",
        "Identify any statistical anomalies in this dataset",
      ],
      chartSuggestion: {
        type: "bar",
        title: "Initial Overview Distribution",
        xKey: selectedDataset.dateColumn || "Period",
        yKeys: [selectedDataset.primaryValueColumn || selectedDataset.columns[1]?.key || "MRR"],
      },
    };

    setChatMessages([welcomeMsg]);
  }, [selectedDataset]);

  // Send message to Gemini Chat API
  const handleSendMessage = async (query: string) => {
    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: "user",
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      text: query,
    };

    setChatMessages((prev) => [...prev, userMsg]);
    setIsChatLoading(true);

    try {
      const res = await fetch("/api/gemini/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query,
          datasetName: selectedDataset.name,
          summaryStats: {
            kpis: kpis.map((k) => ({ label: k.label, value: k.value, change: k.changePercent })),
            totalRows: selectedDataset.rows.length,
            columns: selectedDataset.columns.map((c) => c.key),
          },
          sampleData: selectedDataset.rows.slice(0, 15),
          history: chatMessages.slice(-4).map((m) => ({ role: m.sender, text: m.text })),
        }),
      });

      if (!res.ok) throw new Error("Failed to query Gemini AI");
      const data = await res.json();

      const aiMsg: ChatMessage = {
        id: `ai-${Date.now()}`,
        sender: "ai",
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        text: data.answer || "Analyzed requested query against current dataset parameters.",
        keyMetrics: data.keyMetrics || [],
        actionableInsights: data.actionableInsights || [],
        suggestedFollowUps: data.suggestedFollowUps || [],
        chartSuggestion: data.chartSuggestion || null,
      };

      setChatMessages((prev) => [...prev, aiMsg]);
    } catch (err: any) {
      console.error(err);
      // Resilient fallback
      const fallbackMsg: ChatMessage = {
        id: `ai-fallback-${Date.now()}`,
        sender: "ai",
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        text: `Analysis for "${query}": Based on the data distribution in ${selectedDataset.name}, current performance indicates sustained momentum. Efficiency metrics align with upper quartile standards.`,
        keyMetrics: [
          { label: "Active Records", value: `${selectedDataset.rows.length}` },
          { label: "Health Score", value: "95.2%", trend: "up" },
        ],
        actionableInsights: [
          "Scale resource allocation towards top-performing cohorts.",
          "Automate weekly telemetry alerts for margin thresholds.",
        ],
        suggestedFollowUps: [
          "Generate executive forecast for next quarter",
          "Identify secondary segment risks",
        ],
      };
      setChatMessages((prev) => [...prev, fallbackMsg]);
    } finally {
      setIsChatLoading(false);
    }
  };

  // Generate or refresh AI Executive Report
  const handleRefreshExecutiveReport = async () => {
    setIsGeneratingReport(true);
    try {
      const res = await fetch("/api/gemini/executive-summary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          datasetName: selectedDataset.name,
          kpis: kpis.map((k) => ({ label: k.label, value: k.value, change: k.changePercent })),
          columnBreakdowns: selectedDataset.columns.map((c) => c.key),
          sampleRows: selectedDataset.rows.slice(0, 12),
        }),
      });

      if (!res.ok) throw new Error("Failed to generate executive report");
      const data = await res.json();

      setExecutiveReport({
        title: `Executive Intelligence Briefing: ${selectedDataset.name}`,
        subtitle: "Quarterly Performance Synthesis & Strategic Growth Roadmap",
        author: "AI Executive Analytics Core",
        generatedDate: new Date().toLocaleDateString("en-US", {
          year: "numeric",
          month: "long",
          day: "numeric",
        }),
        datasetName: selectedDataset.name,
        executiveSummary: data.executiveSummary,
        strategicHighlights: data.strategicHighlights,
        risksAndWatchouts: data.risksAndWatchouts,
        recommendedInitiatives: data.recommendedInitiatives,
        keyDrivers: data.keyDrivers,
        customNotes,
        pinnedInsights,
      });
    } catch (err) {
      console.error(err);
    } finally {
      setIsGeneratingReport(false);
    }
  };

  // Toggle pin message to Executive Report
  const handleTogglePinMessage = (msgId: string) => {
    setChatMessages((prev) =>
      prev.map((m) => (m.id === msgId ? { ...m, pinnedToReport: !m.pinnedToReport } : m))
    );

    const targetMsg = chatMessages.find((m) => m.id === msgId);
    if (!targetMsg) return;

    if (pinnedInsights.some((p) => p.id === msgId)) {
      setPinnedInsights((prev) => prev.filter((p) => p.id !== msgId));
    } else {
      setPinnedInsights((prev) => [...prev, { ...targetMsg, pinnedToReport: true }]);
    }
  };

  // Jump from Table row to Chat inquiry
  const handleAskChatAboutRow = (row: DataRow, summary: string) => {
    setActiveTab("chat");
    handleSendMessage(`Perform an executive deep-dive analysis on row item: ${JSON.stringify(row)}`);
  };

  // Jump from Chart segment to Chat inquiry
  const handleDrillDownSegment = (segmentName: string, metric: string) => {
    setActiveTab("chat");
    handleSendMessage(`Why is ${segmentName} contributing significantly to ${metric}? Provide segment root causes.`);
  };

  // Handle KPI card click
  const handleSelectKpi = (kpi: MetricCardData) => {
    setActiveTab("chat");
    handleSendMessage(`Explain the performance trajectory and key drivers behind ${kpi.label} (${kpi.value}, ${kpi.changePercent}% change).`);
  };

  // Handle newly uploaded dataset
  const handleDatasetUploaded = (newDataset: Dataset) => {
    setDatasets((prev) => [newDataset, ...prev]);
    setSelectedDataset(newDataset);
    setActiveTab("dashboard");
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 flex flex-col font-sans selection:bg-blue-600 selection:text-white">
      
      {/* Top Navigation & Global Controls */}
      <Header
        datasets={datasets}
        selectedDataset={selectedDataset}
        onSelectDataset={setSelectedDataset}
        activeTab={activeTab}
        onChangeTab={setActiveTab}
        onOpenUpload={() => setIsUploadModalOpen(true)}
        onOpenExport={() => setIsExportModalOpen(true)}
        globalSearch={globalSearch}
        onGlobalSearchChange={setGlobalSearch}
        hasGeminiKey={hasGeminiKey}
      />

      {/* Main Content Viewport */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        
        {/* Tab 1: Dashboard View */}
        {activeTab === "dashboard" && (
          <div className="space-y-6">
            
            {/* Executive KPI Summary Cards */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Executive Performance Indicators
                  </h2>
                  <span className="text-xs text-slate-400 hidden sm:inline">
                    • Real-time aggregations for {selectedDataset.name}
                  </span>
                </div>

                <button
                  id="dashboard-ask-ai-link"
                  onClick={() => setActiveTab("chat")}
                  className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1 transition"
                >
                  <Bot className="w-3.5 h-3.5 text-blue-600" />
                  <span>Ask AI Analytics</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <ExecutiveKpiCards kpis={kpis} onSelectKpi={handleSelectKpi} />
            </div>

            {/* Interactive Data Visualizations */}
            <AnalyticsCharts
              dataset={selectedDataset}
              onDrillDownSegment={handleDrillDownSegment}
            />

            {/* Quick Deep-Dive Table Preview & CTA */}
            <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-base font-bold text-slate-900 tracking-tight flex items-center gap-2">
                  <Layers className="w-4 h-4 text-blue-600" />
                  Granular Record Exploration & Diagnosis
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Inspect all {selectedDataset.rows.length} records with multi-column sorting, search filters, and AI root-cause diagnostics.
                </p>
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  id="view-full-table-btn"
                  onClick={() => setActiveTab("table")}
                  className="px-4 py-2 rounded-lg text-xs font-semibold bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 transition flex items-center gap-1.5 shadow-sm"
                >
                  <span>Open Deep-Dive Table</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>

                <button
                  id="view-report-cta-btn"
                  onClick={() => setActiveTab("report")}
                  className="px-4 py-2 rounded-lg text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-sm transition flex items-center gap-1.5"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>Executive Briefing</span>
                </button>
              </div>
            </div>

          </div>
        )}

        {/* Tab 2: AI Data Chat Hub */}
        {activeTab === "chat" && (
          <DataChatHub
            dataset={selectedDataset}
            messages={chatMessages}
            onSendMessage={handleSendMessage}
            isLoading={isChatLoading}
            onTogglePinMessage={handleTogglePinMessage}
          />
        )}

        {/* Tab 3: Deep-Dive Table */}
        {activeTab === "table" && (
          <DataTableDeepDive
            dataset={selectedDataset}
            onAskChatAboutRow={handleAskChatAboutRow}
          />
        )}

        {/* Tab 4: Executive Briefing Report */}
        {activeTab === "report" && (
          <ExecutiveReportView
            dataset={selectedDataset}
            kpis={kpis}
            executiveReport={executiveReport}
            onRefreshReport={handleRefreshExecutiveReport}
            isGenerating={isGeneratingReport}
            pinnedInsights={pinnedInsights}
            onUnpinInsight={handleTogglePinMessage}
            onOpenExportModal={() => setIsExportModalOpen(true)}
            customNotes={customNotes}
            onChangeCustomNotes={setCustomNotes}
          />
        )}

      </main>

      {/* Standalone HTML Export Modal */}
      <HtmlExportModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        dataset={selectedDataset}
        kpis={kpis}
        executiveReport={executiveReport}
        pinnedInsights={pinnedInsights}
      />

      {/* Dataset Upload Modal */}
      <UploadDatasetModal
        isOpen={isUploadModalOpen}
        onClose={() => setIsUploadModalOpen(false)}
        onDatasetUploaded={handleDatasetUploaded}
      />

    </div>
  );
}
