import React, { useState, useMemo } from "react";
import { Dataset } from "../types";
import {
  AreaChart,
  Area,
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { formatCompactNumber, formatValue, computeGroupedData } from "../utils/dataAnalytics";
import { BarChart3, LineChart as LineIcon, Layers } from "lucide-react";

interface AnalyticsChartsProps {
  dataset: Dataset;
  onDrillDownSegment?: (segmentName: string, metric: string) => void;
}

const COLORS = ["#2563eb", "#0284c7", "#059669", "#d97706", "#7c3aed", "#db2777", "#475569"];

export const AnalyticsCharts: React.FC<AnalyticsChartsProps> = ({ dataset, onDrillDownSegment }) => {
  const numericColumns = useMemo(
    () => dataset.columns.filter((c) => c.type === "number"),
    [dataset]
  );

  const stringColumns = useMemo(
    () => dataset.columns.filter((c) => c.type === "string" || c.type === "date"),
    [dataset]
  );

  const dateCol = dataset.dateColumn || stringColumns[0]?.key || "Period";

  const [primaryMetric, setPrimaryMetric] = useState<string>(
    dataset.primaryValueColumn || numericColumns[0]?.key || ""
  );
  const [secondaryMetric, setSecondaryMetric] = useState<string>(
    dataset.secondaryValueColumn || numericColumns[1]?.key || ""
  );
  const [chartType, setChartType] = useState<"area" | "line" | "bar">("area");
  const [groupCol, setGroupCol] = useState<string>(
    dataset.categoryColumn || stringColumns[1]?.key || stringColumns[0]?.key || ""
  );

  // Grouped data for category breakdown
  const categoryData = useMemo(() => {
    if (!groupCol || !primaryMetric) return [];
    return computeGroupedData(dataset, groupCol, primaryMetric, "sum").slice(0, 7);
  }, [dataset, groupCol, primaryMetric]);

  const primaryColDef = dataset.columns.find((c) => c.key === primaryMetric);
  const secondaryColDef = dataset.columns.find((c) => c.key === secondaryMetric);

  return (
    <div className="space-y-6">
      
      {/* Top Main Chart Container */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 shadow-sm">
        
        {/* Chart Controls Bar */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 mb-5 border-b border-slate-200">
          <div>
            <h3 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight flex items-center gap-2">
              <span>{primaryColDef?.label || "Primary Performance Trend"}</span>
              {secondaryMetric && (
                <span className="text-xs font-normal text-slate-500">
                  vs {secondaryColDef?.label}
                </span>
              )}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Historical progression across {dataset.rows.length} record periods ({dataset.name})
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Primary Metric Selector */}
            <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 px-2.5 py-1.5 rounded-lg text-xs">
              <span className="text-slate-500 font-medium">Metric 1:</span>
              <select
                id="chart-metric-1-select"
                aria-label="Select primary metric"
                value={primaryMetric}
                onChange={(e) => setPrimaryMetric(e.target.value)}
                className="bg-transparent text-blue-600 font-semibold focus:outline-none cursor-pointer"
              >
                {numericColumns.map((c) => (
                  <option key={c.key} value={c.key} className="bg-white text-slate-800">
                    {c.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Secondary Metric Selector */}
            <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 px-2.5 py-1.5 rounded-lg text-xs">
              <span className="text-slate-500 font-medium">Metric 2:</span>
              <select
                id="chart-metric-2-select"
                aria-label="Select secondary metric"
                value={secondaryMetric}
                onChange={(e) => setSecondaryMetric(e.target.value)}
                className="bg-transparent text-sky-600 font-semibold focus:outline-none cursor-pointer"
              >
                <option value="" className="bg-white text-slate-500">
                  None
                </option>
                {numericColumns
                  .filter((c) => c.key !== primaryMetric)
                  .map((c) => (
                    <option key={c.key} value={c.key} className="bg-white text-slate-800">
                      {c.label}
                    </option>
                  ))}
              </select>
            </div>

            {/* Chart Type Toggle */}
            <div className="flex items-center bg-slate-100 p-0.5 rounded-lg border border-slate-200">
              <button
                id="chart-type-area-btn"
                onClick={() => setChartType("area")}
                className={`p-1.5 rounded-md text-xs transition ${
                  chartType === "area"
                    ? "bg-white text-blue-600 shadow-xs font-semibold"
                    : "text-slate-500 hover:text-slate-900"
                }`}
                title="Area Chart"
              >
                <Layers className="w-3.5 h-3.5" />
              </button>
              <button
                id="chart-type-line-btn"
                onClick={() => setChartType("line")}
                className={`p-1.5 rounded-md text-xs transition ${
                  chartType === "line"
                    ? "bg-white text-blue-600 shadow-xs font-semibold"
                    : "text-slate-500 hover:text-slate-900"
                }`}
                title="Line Chart"
              >
                <LineIcon className="w-3.5 h-3.5" />
              </button>
              <button
                id="chart-type-bar-btn"
                onClick={() => setChartType("bar")}
                className={`p-1.5 rounded-md text-xs transition ${
                  chartType === "bar"
                    ? "bg-white text-blue-600 shadow-xs font-semibold"
                    : "text-slate-500 hover:text-slate-900"
                }`}
                title="Bar Chart"
              >
                <BarChart3 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Primary Chart Area */}
        <div className="h-72 sm:h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            {chartType === "area" ? (
              <AreaChart data={dataset.rows} margin={{ top: 10, right: 20, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="primaryColorGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563eb" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0.0} />
                  </linearGradient>
                  <linearGradient id="secondaryColorGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0284c7" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#0284c7" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.8} />
                <XAxis dataKey={dateCol} stroke="#64748b" fontSize={11} tickLine={false} />
                <YAxis
                  stroke="#64748b"
                  fontSize={11}
                  tickLine={false}
                  tickFormatter={(val) => formatCompactNumber(Number(val))}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#ffffff",
                    borderColor: "#e2e8f0",
                    borderRadius: "8px",
                    color: "#0f172a",
                    boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)",
                    fontSize: "12px",
                  }}
                  formatter={(val: any, name: string) => [
                    formatValue(val, dataset.columns.find((c) => c.key === name)?.format),
                    dataset.columns.find((c) => c.key === name)?.label || name,
                  ]}
                />
                <Legend wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }} />
                <Area
                  type="monotone"
                  dataKey={primaryMetric}
                  name={primaryColDef?.label || primaryMetric}
                  stroke="#2563eb"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#primaryColorGrad)"
                />
                {secondaryMetric && (
                  <Area
                    type="monotone"
                    dataKey={secondaryMetric}
                    name={secondaryColDef?.label || secondaryMetric}
                    stroke="#0284c7"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#secondaryColorGrad)"
                  />
                )}
              </AreaChart>
            ) : chartType === "line" ? (
              <LineChart data={dataset.rows} margin={{ top: 10, right: 20, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.8} />
                <XAxis dataKey={dateCol} stroke="#64748b" fontSize={11} tickLine={false} />
                <YAxis
                  stroke="#64748b"
                  fontSize={11}
                  tickLine={false}
                  tickFormatter={(val) => formatCompactNumber(Number(val))}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#ffffff",
                    borderColor: "#e2e8f0",
                    borderRadius: "8px",
                    color: "#0f172a",
                    boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)",
                    fontSize: "12px",
                  }}
                  formatter={(val: any, name: string) => [
                    formatValue(val, dataset.columns.find((c) => c.key === name)?.format),
                    dataset.columns.find((c) => c.key === name)?.label || name,
                  ]}
                />
                <Legend wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }} />
                <Line
                  type="monotone"
                  dataKey={primaryMetric}
                  name={primaryColDef?.label || primaryMetric}
                  stroke="#2563eb"
                  strokeWidth={3}
                  dot={{ r: 4, fill: "#2563eb" }}
                  activeDot={{ r: 6 }}
                />
                {secondaryMetric && (
                  <Line
                    type="monotone"
                    dataKey={secondaryMetric}
                    name={secondaryColDef?.label || secondaryMetric}
                    stroke="#0284c7"
                    strokeWidth={2.5}
                    dot={{ r: 3, fill: "#0284c7" }}
                  />
                )}
              </LineChart>
            ) : (
              <BarChart data={dataset.rows} margin={{ top: 10, right: 20, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.8} />
                <XAxis dataKey={dateCol} stroke="#64748b" fontSize={11} tickLine={false} />
                <YAxis
                  stroke="#64748b"
                  fontSize={11}
                  tickLine={false}
                  tickFormatter={(val) => formatCompactNumber(Number(val))}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#ffffff",
                    borderColor: "#e2e8f0",
                    borderRadius: "8px",
                    color: "#0f172a",
                    boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)",
                    fontSize: "12px",
                  }}
                  formatter={(val: any, name: string) => [
                    formatValue(val, dataset.columns.find((c) => c.key === name)?.format),
                    dataset.columns.find((c) => c.key === name)?.label || name,
                  ]}
                />
                <Legend wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }} />
                <Bar
                  dataKey={primaryMetric}
                  name={primaryColDef?.label || primaryMetric}
                  fill="#2563eb"
                  radius={[4, 4, 0, 0]}
                />
                {secondaryMetric && (
                  <Bar
                    dataKey={secondaryMetric}
                    name={secondaryColDef?.label || secondaryMetric}
                    fill="#0284c7"
                    radius={[4, 4, 0, 0]}
                  />
                )}
              </BarChart>
            )}
          </ResponsiveContainer>
        </div>
      </div>

      {/* Bottom Dual Distribution Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Segment / Category Distribution Bar */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
          <div className="flex items-center justify-between gap-3 pb-3 mb-4 border-b border-slate-200">
            <div>
              <h4 className="text-sm font-bold text-slate-900 tracking-tight">
                Distribution by {groupCol}
              </h4>
              <p className="text-xs text-slate-500">Total {primaryColDef?.label} contributions</p>
            </div>
            
            <div className="flex items-center gap-1 bg-slate-50 border border-slate-200 px-2 py-1 rounded-md text-xs">
              <span className="text-slate-500">Group:</span>
              <select
                id="chart-group-by-select"
                aria-label="Group by column"
                value={groupCol}
                onChange={(e) => setGroupCol(e.target.value)}
                className="bg-transparent text-blue-600 font-semibold focus:outline-none cursor-pointer"
              >
                {stringColumns.map((c) => (
                  <option key={c.key} value={c.key} className="bg-white text-slate-800">
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                layout="vertical"
                data={categoryData}
                margin={{ top: 5, right: 20, left: 20, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.8} horizontal={false} />
                <XAxis
                  type="number"
                  stroke="#64748b"
                  fontSize={11}
                  tickLine={false}
                  tickFormatter={(val) => formatCompactNumber(Number(val))}
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  stroke="#64748b"
                  fontSize={11}
                  tickLine={false}
                  width={90}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#ffffff",
                    borderColor: "#e2e8f0",
                    borderRadius: "8px",
                    color: "#0f172a",
                    boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)",
                    fontSize: "12px",
                  }}
                  formatter={(val: any) => [
                    formatValue(val, primaryColDef?.format),
                    primaryColDef?.label || "Value",
                  ]}
                />
                <Bar
                  dataKey="value"
                  fill="#3b82f6"
                  radius={[0, 4, 4, 0]}
                  onClick={(entry) => onDrillDownSegment && onDrillDownSegment(entry.name, primaryMetric)}
                  className="cursor-pointer hover:opacity-80 transition"
                >
                  {categoryData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Share of Total Breakdown (Donut) */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
          <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-200">
            <div>
              <h4 className="text-sm font-bold text-slate-900 tracking-tight">
                Share Allocation (% Breakdown)
              </h4>
              <p className="text-xs text-slate-500">Relative contribution across active segments</p>
            </div>
            <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-blue-50 text-blue-600 border border-blue-200">
              Interactive
            </span>
          </div>

          <div className="h-60 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={3}
                  dataKey="value"
                  nameKey="name"
                >
                  {categoryData.map((_, index) => (
                    <Cell key={`donut-cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#ffffff",
                    borderColor: "#e2e8f0",
                    borderRadius: "8px",
                    color: "#0f172a",
                    boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)",
                    fontSize: "12px",
                  }}
                  formatter={(val: any) => [
                    formatValue(val, primaryColDef?.format),
                    "Share Amount",
                  ]}
                />
                <Legend wrapperStyle={{ fontSize: "11px", paddingTop: "6px" }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>
    </div>
  );
};
