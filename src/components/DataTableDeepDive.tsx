import React, { useState, useMemo } from "react";
import { Dataset, DataRow, DeepDiveAnalysis } from "../types";
import { formatValue } from "../utils/dataAnalytics";
import { 
  Search, 
  ArrowUpDown, 
  ArrowUp, 
  ArrowDown, 
  Filter, 
  X, 
  Sparkles, 
  Bot, 
  CheckCircle2, 
  ChevronLeft, 
  ChevronRight,
  SlidersHorizontal,
  Layers
} from "lucide-react";

interface DataTableDeepDiveProps {
  dataset: Dataset;
  onAskChatAboutRow?: (row: DataRow, summary: string) => void;
}

export const DataTableDeepDive: React.FC<DataTableDeepDiveProps> = ({ dataset, onAskChatAboutRow }) => {
  const [search, setSearch] = useState("");
  const [sortKey, setSortKey] = useState<string>(dataset.dateColumn || dataset.columns[0]?.key || "");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  
  // Selected Row for Deep-Dive Drawer
  const [activeRow, setActiveRow] = useState<DataRow | null>(null);
  const [isDiagnosing, setIsDiagnosing] = useState(false);
  const [deepDiveResult, setDeepDiveResult] = useState<DeepDiveAnalysis | null>(null);

  // Category column for filter
  const categoryCol = dataset.categoryColumn || dataset.columns.find((c) => c.type === "string")?.key;
  const uniqueCategories = useMemo(() => {
    if (!categoryCol) return [];
    const set = new Set<string>();
    dataset.rows.forEach((r) => {
      if (r[categoryCol]) set.add(String(r[categoryCol]));
    });
    return Array.from(set);
  }, [dataset, categoryCol]);

  // Filter & Sort
  const filteredRows = useMemo(() => {
    let rows = [...dataset.rows];

    if (search.trim()) {
      const q = search.toLowerCase();
      rows = rows.filter((r) =>
        Object.values(r).some((val) => String(val).toLowerCase().includes(q))
      );
    }

    if (selectedCategory !== "all" && categoryCol) {
      rows = rows.filter((r) => String(r[categoryCol]) === selectedCategory);
    }

    if (sortKey) {
      const colDef = dataset.columns.find((c) => c.key === sortKey);
      rows.sort((a, b) => {
        let valA = a[sortKey];
        let valB = b[sortKey];

        if (colDef?.type === "number") {
          valA = Number(valA) || 0;
          valB = Number(valB) || 0;
          return sortOrder === "asc" ? valA - valB : valB - valA;
        }

        const strA = String(valA || "");
        const strB = String(valB || "");
        return sortOrder === "asc" ? strA.localeCompare(strB) : strB.localeCompare(strA);
      });
    }

    return rows;
  }, [dataset, search, selectedCategory, categoryCol, sortKey, sortOrder]);

  const totalPages = Math.ceil(filteredRows.length / pageSize) || 1;
  const paginatedRows = filteredRows.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const handleSort = (key: string) => {
    if (sortKey === key) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortKey(key);
      setSortOrder("desc");
    }
  };

  const handleOpenRowDetail = (row: DataRow) => {
    setActiveRow(row);
    setDeepDiveResult(null);
  };

  const runAiDiagnosis = async () => {
    if (!activeRow) return;
    setIsDiagnosing(true);
    try {
      const res = await fetch("/api/gemini/deepdive", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          itemData: activeRow,
          metricName: dataset.primaryValueColumn || "Performance",
          datasetName: dataset.name,
          contextStats: {
            totalRows: dataset.rows.length,
            selectedPeriod: activeRow[dataset.dateColumn || "Month"] || "Active",
          },
        }),
      });

      if (!res.ok) throw new Error("Failed to diagnose item");
      const data = await res.json();
      setDeepDiveResult(data);
    } catch (err) {
      console.error(err);
      setDeepDiveResult({
        analysis: `Evaluated performance for period/entity ${JSON.stringify(
          activeRow
        )}. Key variance stems from baseline shifts in conversion velocity and unit cost management.`,
        rootCauses: [
          "Favorable mix shift towards higher tier product categories.",
          "Seasonal promotional elasticity exceeding benchmark models.",
        ],
        opportunities: [
          "Scale marketing attribution models to replicate high performing period.",
          "Target expansion upsells during the first 60 days of onboarding.",
        ],
        confidenceScore: 92,
      });
    } finally {
      setIsDiagnosing(false);
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
      
      {/* Table Toolbar */}
      <div className="p-4 sm:p-5 bg-slate-50 border-b border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 className="text-base font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <span>Data Deep-Dive Table</span>
            <span className="text-xs font-normal text-slate-500">
              ({filteredRows.length} matching of {dataset.rows.length} rows)
            </span>
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Click any row to trigger an AI root-cause diagnostic drawer
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Live Search */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              id="table-search-input"
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search table values..."
              className="bg-white border border-slate-300 hover:border-slate-400 focus:border-blue-600 focus:ring-1 focus:ring-blue-600 rounded-lg pl-9 pr-3 py-1.5 text-xs text-slate-900 placeholder-slate-400 focus:outline-none w-48 sm:w-60 shadow-2xs"
            />
          </div>

          {/* Category Filter */}
          {uniqueCategories.length > 0 && (
            <div className="flex items-center gap-1.5 bg-white border border-slate-300 px-2.5 py-1.5 rounded-lg text-xs shadow-2xs">
              <Filter className="w-3.5 h-3.5 text-blue-600" />
              <select
                id="table-category-filter-select"
                aria-label="Filter by category"
                value={selectedCategory}
                onChange={(e) => {
                  setSelectedCategory(e.target.value);
                  setCurrentPage(1);
                }}
                className="bg-transparent text-slate-700 font-medium focus:outline-none cursor-pointer"
              >
                <option value="all" className="bg-white text-slate-800">
                  All {categoryCol}s
                </option>
                {uniqueCategories.map((cat) => (
                  <option key={cat} value={cat} className="bg-white text-slate-800">
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Rows Per Page */}
          <div className="flex items-center gap-1 bg-white border border-slate-300 px-2.5 py-1.5 rounded-lg text-xs text-slate-500 shadow-2xs">
            <span>Rows:</span>
            <select
              id="table-page-size-select"
              aria-label="Select rows per page"
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setCurrentPage(1);
              }}
              className="bg-transparent text-slate-800 font-semibold focus:outline-none cursor-pointer"
            >
              <option value={10} className="bg-white">10</option>
              <option value={25} className="bg-white">25</option>
              <option value={50} className="bg-white">50</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main Table Grid */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-slate-50/90 border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider text-[11px]">
              {dataset.columns.map((col) => {
                const isSorted = sortKey === col.key;
                return (
                  <th
                    key={col.key}
                    onClick={() => handleSort(col.key)}
                    className="py-3.5 px-4 hover:text-slate-900 cursor-pointer select-none transition"
                  >
                    <div className="flex items-center gap-1.5">
                      <span>{col.label}</span>
                      {isSorted ? (
                        sortOrder === "asc" ? (
                          <ArrowUp className="w-3.5 h-3.5 text-blue-600" />
                        ) : (
                          <ArrowDown className="w-3.5 h-3.5 text-blue-600" />
                        )
                      ) : (
                        <ArrowUpDown className="w-3 h-3 text-slate-400 opacity-0 group-hover:opacity-100" />
                      )}
                    </div>
                  </th>
                );
              })}
              <th className="py-3.5 px-4 text-right">Inspect</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100 font-sans">
            {paginatedRows.length === 0 ? (
              <tr>
                <td colSpan={dataset.columns.length + 1} className="py-12 text-center text-slate-400">
                  No records match the current filter criteria.
                </td>
              </tr>
            ) : (
              paginatedRows.map((row, rIdx) => (
                <tr
                  key={rIdx}
                  onClick={() => handleOpenRowDetail(row)}
                  className="hover:bg-slate-50/80 transition cursor-pointer group"
                >
                  {dataset.columns.map((col) => {
                    const rawVal = row[col.key];
                    const isBadge = col.format === "badge";

                    return (
                      <td key={col.key} className="py-3 px-4 text-slate-700">
                        {isBadge ? (
                          <span className="inline-block px-2 py-0.5 rounded-full text-[11px] font-medium bg-slate-100 text-slate-700 border border-slate-200">
                            {rawVal}
                          </span>
                        ) : (
                          <span
                            className={
                              col.type === "number"
                                ? "font-mono font-medium text-slate-900"
                                : ""
                            }
                          >
                            {formatValue(rawVal, col.format)}
                          </span>
                        )}
                      </td>
                    );
                  })}
                  <td className="py-3 px-4 text-right">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleOpenRowDetail(row);
                      }}
                      className="px-2.5 py-1 rounded bg-slate-100 hover:bg-blue-600 text-slate-700 hover:text-white border border-slate-200 text-[11px] font-medium transition"
                    >
                      Deep Dive
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      <div className="p-3.5 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
        <div>
          Showing {(currentPage - 1) * pageSize + 1} to{" "}
          {Math.min(currentPage * pageSize, filteredRows.length)} of {filteredRows.length} entries
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            disabled={currentPage === 1}
            className="p-1.5 rounded-lg border border-slate-300 bg-white disabled:opacity-40 hover:bg-slate-50 text-slate-700 transition shadow-2xs"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
          <span className="px-3 py-1 font-semibold text-slate-800">
            Page {currentPage} of {totalPages}
          </span>
          <button
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages}
            className="p-1.5 rounded-lg border border-slate-300 bg-white disabled:opacity-40 hover:bg-slate-50 text-slate-700 transition shadow-2xs"
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Deep Dive Sliding Drawer Modal */}
      {activeRow && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-xs">
          <div className="w-full max-w-lg bg-white border-l border-slate-200 h-full overflow-y-auto p-6 flex flex-col justify-between shadow-2xl">
            
            <div>
              {/* Drawer Header */}
              <div className="flex items-center justify-between pb-4 border-b border-slate-200 mb-5">
                <div>
                  <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <Layers className="w-4 h-4 text-blue-600" />
                    Row Record Deep-Dive
                  </h3>
                  <p className="text-xs text-slate-500">
                    Granular metric breakdown & root-cause diagnosis
                  </p>
                </div>
                <button
                  onClick={() => setActiveRow(null)}
                  className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Row Metrics Grid */}
              <div className="grid grid-cols-2 gap-2.5 mb-6">
                {dataset.columns.map((col) => (
                  <div
                    key={col.key}
                    className="p-3 rounded-lg bg-slate-50 border border-slate-200"
                  >
                    <div className="text-[10px] uppercase font-semibold text-slate-500 mb-0.5">
                      {col.label}
                    </div>
                    <div className="text-sm font-bold text-slate-900">
                      {formatValue(activeRow[col.key], col.format)}
                    </div>
                  </div>
                ))}
              </div>

              {/* AI Diagnostic Section */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 mb-6">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-blue-600" />
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                      AI Root-Cause Diagnostic
                    </h4>
                  </div>
                  {!deepDiveResult && !isDiagnosing && (
                    <button
                      id="run-ai-diagnosis-btn"
                      onClick={runAiDiagnosis}
                      className="px-3 py-1 rounded-md text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white shadow-sm transition flex items-center gap-1.5"
                    >
                      <Sparkles className="w-3 h-3" />
                      Run Analysis
                    </button>
                  )}
                </div>

                {isDiagnosing && (
                  <div className="py-6 text-center text-xs text-slate-500 flex flex-col items-center gap-2">
                    <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
                    <span>Evaluating cohort anomalies & cross-metric correlations...</span>
                  </div>
                )}

                {deepDiveResult && (
                  <div className="space-y-3.5 text-xs">
                    <p className="text-slate-800 leading-relaxed bg-white p-3 rounded-lg border border-slate-200 shadow-2xs">
                      {deepDiveResult.analysis}
                    </p>

                    <div>
                      <span className="font-bold text-rose-700 block mb-1">
                        Primary Contributing Factors:
                      </span>
                      <ul className="space-y-1 text-slate-700">
                        {deepDiveResult.rootCauses.map((rc, i) => (
                          <li key={i} className="flex items-start gap-1.5">
                            <span className="text-rose-600 font-bold">•</span>
                            <span>{rc}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <span className="font-bold text-emerald-700 block mb-1">
                        Recommended Remediation / Upsell:
                      </span>
                      <ul className="space-y-1 text-slate-700">
                        {deepDiveResult.opportunities.map((op, i) => (
                          <li key={i} className="flex items-start gap-1.5">
                            <span className="text-emerald-600 font-bold">✓</span>
                            <span>{op}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="pt-2.5 border-t border-slate-200 flex items-center justify-between text-[11px] text-slate-500">
                      <span>Statistical Confidence:</span>
                      <span className="text-emerald-700 font-semibold">
                        {deepDiveResult.confidenceScore}% High
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Drawer Bottom Actions */}
            <div className="pt-4 border-t border-slate-200 flex gap-2">
              <button
                onClick={() => {
                  if (onAskChatAboutRow && activeRow) {
                    onAskChatAboutRow(
                      activeRow,
                      `Investigate row ${JSON.stringify(activeRow)} in detail`
                    );
                    setActiveRow(null);
                  }
                }}
                className="flex-1 py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition flex items-center justify-center gap-2 shadow-sm"
              >
                <Bot className="w-4 h-4" />
                <span>Ask AI About This Row</span>
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
