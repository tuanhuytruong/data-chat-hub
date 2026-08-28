import React from "react";
import { MetricCardData } from "../types";
import { TrendingUp, TrendingDown, ArrowUpRight, Sparkles } from "lucide-react";

interface ExecutiveKpiCardsProps {
  kpis: MetricCardData[];
  onSelectKpi?: (kpi: MetricCardData) => void;
}

export const ExecutiveKpiCards: React.FC<ExecutiveKpiCardsProps> = ({ kpis, onSelectKpi }) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
      {kpis.map((kpi, index) => {
        const isPositive = (kpi.changePercent ?? 0) >= 0;

        // Render mini SVG sparkline
        const sparkline = kpi.sparklineData || [10, 15, 12, 18, 22, 20, 28, 32];
        const min = Math.min(...sparkline);
        const max = Math.max(...sparkline) || 1;
        const range = max - min || 1;
        const width = 80;
        const height = 28;
        const points = sparkline
          .map((val, i) => {
            const x = (i / (sparkline.length - 1)) * width;
            const y = height - ((val - min) / range) * (height - 6) - 3;
            return `${x},${y}`;
          })
          .join(" ");

        return (
          <div
            key={kpi.id || index}
            id={`kpi-card-${kpi.id}`}
            onClick={() => onSelectKpi && onSelectKpi(kpi)}
            className="group relative bg-white hover:bg-slate-50/70 border border-slate-200 hover:border-blue-300 rounded-xl p-5 transition-all duration-200 cursor-pointer shadow-xs hover:shadow-md"
          >
            {/* Top row: Label & Drilldown icon */}
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 group-hover:text-slate-700">
                {kpi.label}
              </span>
              <span className="opacity-0 group-hover:opacity-100 transition-opacity text-blue-600 p-1 bg-blue-50 rounded-md">
                <ArrowUpRight className="w-3.5 h-3.5" />
              </span>
            </div>

            {/* Middle row: Large Value & Sparkline */}
            <div className="flex items-end justify-between gap-2 mb-3">
              <div className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 font-sans">
                {kpi.value}
              </div>

              {/* Sparkline */}
              <div className="shrink-0 mb-1">
                <svg width={width} height={height} className="overflow-visible">
                  <polyline
                    fill="none"
                    stroke={isPositive ? "#059669" : "#e11d48"}
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    points={points}
                  />
                </svg>
              </div>
            </div>

            {/* Bottom row: Trend badge & Context */}
            <div className="flex items-center justify-between text-xs pt-2.5 border-t border-slate-100">
              <div className="flex items-center gap-1.5">
                <span
                  className={`inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full font-semibold text-[11px] ${
                    isPositive
                      ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                      : "bg-rose-50 text-rose-700 border border-rose-200"
                  }`}
                >
                  {isPositive ? (
                    <TrendingUp className="w-3 h-3" />
                  ) : (
                    <TrendingDown className="w-3 h-3" />
                  )}
                  {Math.abs(kpi.changePercent || 0)}%
                </span>
                <span className="text-slate-500 text-[11px] truncate max-w-[110px]">
                  {kpi.subtext || "vs prior"}
                </span>
              </div>

              <span className="text-[10px] text-slate-400 font-medium group-hover:text-blue-600 transition">
                Ask AI →
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
};
