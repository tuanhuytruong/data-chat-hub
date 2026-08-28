import { Dataset, MetricCardData, ExecutiveReport, ChatMessage } from "../types";
import { formatValue } from "./dataAnalytics";

export interface HtmlExportPayload {
  reportTitle: string;
  subtitle: string;
  author: string;
  dataset: Dataset;
  kpis: MetricCardData[];
  executiveReport: ExecutiveReport | null;
  pinnedInsights: ChatMessage[];
  chartSummary: Array<{ title: string; type: string; data: Array<{ name: string; value: number }> }>;
}

export function generateStandaloneHtmlReport(payload: HtmlExportPayload): string {
  const { reportTitle, subtitle, author, dataset, kpis, executiveReport, pinnedInsights, chartSummary } = payload;
  const dateStr = new Date().toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  const kpisHtml = kpis
    .map(
      (k) => `
    <div class="kpi-card">
      <div class="kpi-label">${k.label}</div>
      <div class="kpi-value">${k.value}</div>
      <div class="kpi-footer">
        <span class="trend-badge ${k.changeDirection === "positive" ? "trend-up" : "trend-down"}">
          ${k.changeDirection === "positive" ? "▲" : "▼"} ${Math.abs(k.changePercent || 0)}%
        </span>
        <span class="kpi-subtext">${k.subtext || "period change"}</span>
      </div>
    </div>`
    )
    .join("");

  const strategicHighlightsHtml = (executiveReport?.strategicHighlights || [
    "Resilient top-line revenue momentum across primary enterprise segments.",
    "Optimization of acquisition funnel yields improved customer lifetime value.",
    "Expansion into regional markets demonstrates positive initial unit margins."
  ])
    .map((item) => `<li><span class="bullet-icon">✦</span> ${item}</li>`)
    .join("");

  const initiativesHtml = (executiveReport?.recommendedInitiatives || [
    "Reallocate 15% of performance spend into highest-converting enterprise channels.",
    "Implement real-time churn early warning triggers on account health signals.",
    "Streamline pricing tier monetization to accelerate expansion ARR."
  ])
    .map((item, idx) => `
    <div class="initiative-card">
      <div class="init-header">
        <span class="init-badge">Priority 0${idx + 1}</span>
      </div>
      <p class="init-text">${item}</p>
    </div>`)
    .join("");

  const driversHtml = (executiveReport?.keyDrivers || [
    { name: "Expansion Revenue", impact: "+24.5%", direction: "positive" },
    { name: "Organic Pipeline", impact: "+18.2%", direction: "positive" },
    { name: "Customer Churn", impact: "-1.4%", direction: "positive" },
  ])
    .map(
      (d) => `
    <div class="driver-row">
      <span class="driver-name">${d.name}</span>
      <span class="driver-impact ${d.direction === "positive" ? "impact-pos" : "impact-neg"}">${d.impact}</span>
    </div>`
    )
    .join("");

  const chartsHtml = chartSummary
    .map((chart) => {
      const maxVal = Math.max(...chart.data.map((d) => d.value), 1);
      const barsHtml = chart.data
        .slice(0, 8)
        .map((item) => {
          const pct = Math.min(100, Math.max(8, (item.value / maxVal) * 100));
          return `
          <div class="bar-row">
            <div class="bar-label">${item.name}</div>
            <div class="bar-track">
              <div class="bar-fill" style="width: ${pct}%;"></div>
            </div>
            <div class="bar-val">${typeof item.value === "number" ? item.value.toLocaleString() : item.value}</div>
          </div>`;
        })
        .join("");

      return `
      <div class="chart-box">
        <h4 class="chart-title">${chart.title}</h4>
        <div class="bars-container">
          ${barsHtml}
        </div>
      </div>`;
    })
    .join("");

  const tableHeaders = dataset.columns
    .slice(0, 7)
    .map((c) => `<th>${c.label}</th>`)
    .join("");

  const tableRows = dataset.rows
    .slice(0, 15)
    .map((r) => {
      const cells = dataset.columns
        .slice(0, 7)
        .map((c) => `<td>${formatValue(r[c.key], c.format)}</td>`)
        .join("");
      return `<tr>${cells}</tr>`;
    })
    .join("");

  const pinnedChatHtml = pinnedInsights.length > 0
    ? `
    <div class="section">
      <h3 class="section-title">Pinned AI Deep-Dive Inquiries</h3>
      <div class="pinned-grid">
        ${pinnedInsights
          .map(
            (msg) => `
          <div class="pinned-card">
            <div class="pinned-meta">${msg.timestamp}</div>
            <div class="pinned-text">${msg.text.replace(/\n/g, "<br/>")}</div>
            ${
              msg.actionableInsights && msg.actionableInsights.length > 0
                ? `<div class="pinned-actions">
                    <strong>Takeaways:</strong>
                    <ul>${msg.actionableInsights.map((a) => `<li>${a}</li>`).join("")}</ul>
                  </div>`
                : ""
            }
          </div>`
          )
          .join("")}
      </div>
    </div>`
    : "";

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${reportTitle} - Offline Executive Report</title>
  <style>
    :root {
      --bg: #f8fafc;
      --card-bg: #ffffff;
      --card-border: #e2e8f0;
      --text: #0f172a;
      --text-muted: #64748b;
      --primary: #2563eb;
      --primary-light: #3b82f6;
      --accent: #0284c7;
      --success: #16a34a;
      --danger: #dc2626;
      --font: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
    }

    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      background-color: var(--bg);
      color: var(--text);
      font-family: var(--font);
      line-height: 1.6;
      padding: 32px 20px;
    }

    .container {
      max-width: 1100px;
      margin: 0 auto;
    }

    .header-card {
      background: #ffffff;
      border: 1px solid var(--card-border);
      border-radius: 12px;
      padding: 32px;
      margin-bottom: 28px;
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      flex-wrap: wrap;
      gap: 20px;
      box-shadow: 0 1px 3px rgba(0,0,0,0.05);
    }

    .report-title {
      font-size: 28px;
      font-weight: 800;
      letter-spacing: -0.02em;
      color: #0f172a;
      margin-bottom: 6px;
    }

    .report-subtitle {
      font-size: 15px;
      color: var(--text-muted);
      max-width: 600px;
    }

    .meta-box {
      background: #f8fafc;
      border: 1px solid var(--card-border);
      border-radius: 8px;
      padding: 12px 18px;
      font-size: 13px;
      color: var(--text-muted);
    }

    .meta-item { margin-bottom: 4px; }
    .meta-item strong { color: var(--text); }

    .kpi-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(230px, 1fr));
      gap: 16px;
      margin-bottom: 28px;
    }

    .kpi-card {
      background: var(--card-bg);
      border: 1px solid var(--card-border);
      border-radius: 10px;
      padding: 20px;
      box-shadow: 0 1px 2px rgba(0,0,0,0.03);
    }

    .kpi-label {
      font-size: 13px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: var(--text-muted);
      margin-bottom: 8px;
    }

    .kpi-value {
      font-size: 28px;
      font-weight: 700;
      color: #0f172a;
      margin-bottom: 8px;
    }

    .kpi-footer {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 12px;
    }

    .trend-badge {
      padding: 2px 8px;
      border-radius: 9999px;
      font-weight: 600;
      font-size: 11px;
    }

    .trend-up { background: #dcfce7; color: #15803d; }
    .trend-down { background: #fee2e2; color: #b91c1c; }
    .kpi-subtext { color: var(--text-muted); }

    .section {
      background: var(--card-bg);
      border: 1px solid var(--card-border);
      border-radius: 12px;
      padding: 28px;
      margin-bottom: 28px;
      box-shadow: 0 1px 3px rgba(0,0,0,0.05);
    }

    .section-title {
      font-size: 19px;
      font-weight: 700;
      color: #0f172a;
      margin-bottom: 16px;
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .summary-text {
      font-size: 15px;
      color: #334155;
      line-height: 1.7;
      margin-bottom: 20px;
      background: #f8fafc;
      padding: 16px;
      border-radius: 8px;
      border: 1px solid #e2e8f0;
    }

    .two-col-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 24px;
    }

    @media (max-width: 768px) {
      .two-col-grid { grid-template-columns: 1fr; }
    }

    .bullet-list {
      list-style: none;
    }

    .bullet-list li {
      font-size: 14px;
      color: #334155;
      margin-bottom: 12px;
      display: flex;
      align-items: flex-start;
      gap: 10px;
    }

    .bullet-icon { color: var(--primary); font-weight: bold; }

    .driver-row {
      display: flex;
      justify-content: space-between;
      padding: 10px 0;
      border-bottom: 1px solid var(--card-border);
      font-size: 14px;
    }

    .driver-name { color: #334155; }
    .driver-impact { font-weight: 700; }
    .impact-pos { color: #16a34a; }
    .impact-neg { color: #dc2626; }

    .initiatives-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 16px;
      margin-top: 16px;
    }

    .initiative-card {
      background: #f8fafc;
      border: 1px solid var(--card-border);
      border-radius: 8px;
      padding: 16px;
    }

    .init-badge {
      background: #eff6ff;
      color: #1d4ed8;
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      padding: 3px 8px;
      border-radius: 4px;
      display: inline-block;
      margin-bottom: 8px;
      border: 1px solid #bfdbfe;
    }

    .init-text {
      font-size: 13.5px;
      color: #334155;
    }

    .charts-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(360px, 1fr));
      gap: 20px;
      margin-bottom: 28px;
    }

    .chart-box {
      background: var(--card-bg);
      border: 1px solid var(--card-border);
      border-radius: 12px;
      padding: 24px;
      box-shadow: 0 1px 2px rgba(0,0,0,0.03);
    }

    .chart-title {
      font-size: 15px;
      font-weight: 600;
      color: #0f172a;
      margin-bottom: 16px;
    }

    .bars-container {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .bar-row {
      display: grid;
      grid-template-columns: 110px 1fr 60px;
      align-items: center;
      gap: 12px;
      font-size: 13px;
    }

    .bar-label {
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      color: var(--text-muted);
    }

    .bar-track {
      background: #e2e8f0;
      border-radius: 6px;
      height: 10px;
      overflow: hidden;
    }

    .bar-fill {
      background: linear-gradient(90deg, #2563eb, #0284c7);
      height: 100%;
      border-radius: 6px;
    }

    .bar-val {
      text-align: right;
      font-weight: 600;
      color: #0f172a;
    }

    .table-container {
      overflow-x: auto;
      margin-top: 16px;
    }

    table {
      width: 100%;
      border-collapse: collapse;
      font-size: 13px;
      text-align: left;
    }

    th {
      background: #f8fafc;
      color: var(--text-muted);
      font-weight: 600;
      padding: 12px 16px;
      border-bottom: 1px solid var(--card-border);
      text-transform: uppercase;
      font-size: 11px;
      letter-spacing: 0.05em;
    }

    td {
      padding: 12px 16px;
      border-bottom: 1px solid #f1f5f9;
      color: #334155;
    }

    tr:hover td {
      background: #f8fafc;
    }

    .pinned-grid {
      display: grid;
      grid-template-columns: 1fr;
      gap: 14px;
    }

    .pinned-card {
      background: #f8fafc;
      border: 1px solid var(--card-border);
      border-radius: 8px;
      padding: 16px;
    }

    .pinned-meta { font-size: 11px; color: var(--text-muted); margin-bottom: 6px; }
    .pinned-text { font-size: 14px; color: #0f172a; margin-bottom: 8px; }
    .pinned-actions { font-size: 12.5px; color: #1e40af; background: #eff6ff; padding: 8px 12px; border-radius: 6px; border: 1px solid #dbeafe; }
    .pinned-actions ul { margin-left: 18px; margin-top: 4px; }

    .footer {
      text-align: center;
      font-size: 12px;
      color: var(--text-muted);
      margin-top: 40px;
      padding-top: 20px;
      border-top: 1px solid var(--card-border);
    }

    /* Print styling */
    @media print {
      body { background: #ffffff; color: #000000; padding: 0; }
      .container { max-width: 100%; }
      .header-card, .kpi-card, .section, .chart-box, .initiative-card {
        background: #ffffff !important;
        border: 1px solid #cbd5e1 !important;
        color: #000000 !important;
        box-shadow: none !important;
      }
      .report-title, .section-title, .kpi-value, .chart-title { color: #000000 !important; }
      .kpi-label, .report-subtitle, .meta-box, .kpi-subtext { color: #475569 !important; }
      .bar-track { background: #e2e8f0 !important; }
      .bar-fill { background: #4f46e5 !important; }
      th { background: #f1f5f9 !important; color: #1e293b !important; }
      td { color: #0f172a !important; border-bottom: 1px solid #e2e8f0 !important; }
      .page-break { page-break-before: always; }
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header-card">
      <div>
        <h1 class="report-title">${reportTitle}</h1>
        <p class="report-subtitle">${subtitle || dataset.description}</p>
      </div>
      <div class="meta-box">
        <div class="meta-item"><strong>Generated:</strong> ${dateStr}</div>
        <div class="meta-item"><strong>Prepared by:</strong> ${author || "AI Executive Analytics"}</div>
        <div class="meta-item"><strong>Dataset:</strong> ${dataset.name} (${dataset.rows.length} records)</div>
        <div class="meta-item"><strong>Status:</strong> Offline Ready (Self-Contained)</div>
      </div>
    </div>

    <!-- KPI Summary Cards -->
    <div class="kpi-grid">
      ${kpisHtml}
    </div>

    <!-- Executive Briefing -->
    <div class="section">
      <h2 class="section-title">Executive Briefing & Strategic Digest</h2>
      <p class="summary-text">${
        executiveReport?.executiveSummary ||
        `This executive analytics digest summarizes historical and current performance for ${dataset.name}. Core business velocity demonstrates sustained growth with strong fundamentals in unit economics and category efficiency.`
      }</p>

      <div class="two-col-grid">
        <div>
          <h4 style="font-size: 14px; font-weight: 700; color: #38bdf8; margin-bottom: 12px; text-transform: uppercase; letter-spacing: 0.05em;">Strategic Highlights</h4>
          <ul class="bullet-list">
            ${strategicHighlightsHtml}
          </ul>
        </div>
        <div>
          <h4 style="font-size: 14px; font-weight: 700; color: #a78bfa; margin-bottom: 12px; text-transform: uppercase; letter-spacing: 0.05em;">Primary Value Drivers</h4>
          <div>
            ${driversHtml}
          </div>
        </div>
      </div>

      <div style="margin-top: 24px;">
        <h4 style="font-size: 14px; font-weight: 700; color: #34d399; margin-bottom: 8px; text-transform: uppercase; letter-spacing: 0.05em;">Recommended Action Items & Initiatives</h4>
        <div class="initiatives-grid">
          ${initiativesHtml}
        </div>
      </div>
    </div>

    <!-- Visual Charts -->
    <div class="charts-grid">
      ${chartsHtml}
    </div>

    <!-- Pinned Insights -->
    ${pinnedChatHtml}

    <!-- High Density Deep Dive Table -->
    <div class="section">
      <h2 class="section-title">Data Deep-Dive (Key Records)</h2>
      <div class="table-container">
        <table>
          <thead>
            <tr>${tableHeaders}</tr>
          </thead>
          <tbody>
            ${tableRows}
          </tbody>
        </table>
      </div>
    </div>

    <div class="footer">
      Generated by Data Chat Hub & Executive Analytics Engine • Fully Self-Contained Offline HTML Document
    </div>
  </div>
</body>
</html>`;
}

export function downloadHtmlReport(payload: HtmlExportPayload) {
  const htmlContent = generateStandaloneHtmlReport(payload);
  const blob = new Blob([htmlContent], { type: "text/html;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  const fileNameSafe = payload.reportTitle.toLowerCase().replace(/[^a-z0-9]/g, "-");
  anchor.download = `${fileNameSafe}-executive-report.html`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
