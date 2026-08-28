import { Dataset, ColumnMetadata, MetricCardData, DataRow } from "../types";
import Papa from "papaparse";

export function formatValue(value: any, format?: ColumnMetadata["format"]): string {
  if (value === undefined || value === null) return "—";
  if (typeof value === "number") {
    if (format === "currency") {
      return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
        maximumFractionDigits: value > 1000 ? 0 : 2,
      }).format(value);
    }
    if (format === "percent") {
      return `${value.toFixed(1)}%`;
    }
    if (format === "number") {
      return new Intl.NumberFormat("en-US", { maximumFractionDigits: 1 }).format(value);
    }
    return value.toLocaleString("en-US");
  }
  return String(value);
}

export function formatCompactNumber(num: number): string {
  if (Math.abs(num) >= 1_000_000) {
    return `${(num / 1_000_000).toFixed(1)}M`;
  }
  if (Math.abs(num) >= 1_000) {
    return `${(num / 1_000).toFixed(1)}k`;
  }
  return num.toFixed(1);
}

export function computeDatasetKpis(dataset: Dataset): MetricCardData[] {
  const rows = dataset.rows;
  if (!rows || rows.length === 0) return [];

  const numericCols = dataset.columns.filter((c) => c.type === "number");
  const kpis: MetricCardData[] = [];

  // Pick top 4 relevant metrics
  const targetCols = numericCols.slice(0, 4);

  targetCols.forEach((col, idx) => {
    const values = rows.map((r) => Number(r[col.key]) || 0);
    const sum = values.reduce((a, b) => a + b, 0);
    const avg = sum / (values.length || 1);
    const latest = values[values.length - 1] ?? 0;
    const previous = values[values.length - 2] ?? values[0] ?? 0;

    const diff = latest - previous;
    const changePercent = previous !== 0 ? (diff / Math.abs(previous)) * 100 : 0;
    const isSumMetric = col.key.toLowerCase().includes("revenue") || col.key.toLowerCase().includes("volume") || col.key.toLowerCase().includes("spend") || col.key.toLowerCase().includes("orders");

    const displayVal = isSumMetric ? latest : avg;

    kpis.push({
      id: col.key,
      label: col.label,
      value: formatValue(displayVal, col.format),
      rawNumericValue: displayVal,
      changePercent: Number(changePercent.toFixed(1)),
      changeDirection: changePercent >= 0 ? "positive" : "negative",
      subtext: isSumMetric ? "Latest period value" : "Dataset average",
      sparklineData: values.slice(-10),
      category: idx % 2 === 0 ? "financial" : "growth",
    });
  });

  return kpis;
}

export function computeGroupedData(
  dataset: Dataset,
  groupByKey: string,
  metricKey: string,
  aggType: "sum" | "avg" | "count" = "sum"
): Array<{ name: string; value: number; count: number }> {
  const map = new Map<string, { sum: number; count: number }>();

  dataset.rows.forEach((row) => {
    const key = String(row[groupByKey] || "Unassigned");
    const val = Number(row[metricKey]) || 0;
    const current = map.get(key) || { sum: 0, count: 0 };
    current.sum += val;
    current.count += 1;
    map.set(key, current);
  });

  return Array.from(map.entries()).map(([name, stat]) => ({
    name,
    value: aggType === "avg" ? Number((stat.sum / (stat.count || 1)).toFixed(2)) : Number(stat.sum.toFixed(2)),
    count: stat.count,
  })).sort((a, b) => b.value - a.value);
}

export function detectAnomalies(dataset: Dataset, metricKey: string): Array<{ row: DataRow; score: number; reason: string }> {
  const values = dataset.rows.map((r) => Number(r[metricKey]) || 0);
  if (values.length < 4) return [];

  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  const variance = values.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / values.length;
  const stdDev = Math.sqrt(variance);

  if (stdDev === 0) return [];

  const anomalies: Array<{ row: DataRow; score: number; reason: string }> = [];

  dataset.rows.forEach((row) => {
    const val = Number(row[metricKey]) || 0;
    const zScore = (val - mean) / stdDev;
    if (Math.abs(zScore) >= 1.75) {
      anomalies.push({
        row,
        score: Number(zScore.toFixed(2)),
        reason: zScore > 0 ? `Unusually high ${metricKey} (+${zScore.toFixed(1)}σ from mean)` : `Unusually low ${metricKey} (${zScore.toFixed(1)}σ from mean)`,
      });
    }
  });

  return anomalies;
}

export function parseUploadedContent(name: string, content: string, fileType: "csv" | "json"): Dataset {
  let rows: DataRow[] = [];
  if (fileType === "json") {
    const parsed = JSON.parse(content);
    rows = Array.isArray(parsed) ? parsed : [parsed];
  } else {
    const parsed = Papa.parse(content, { header: true, dynamicTyping: true, skipEmptyLines: true });
    rows = parsed.data as DataRow[];
  }

  if (rows.length === 0) {
    throw new Error("Parsed data contains no rows.");
  }

  const sample = rows[0];
  const columns: ColumnMetadata[] = Object.keys(sample).map((key) => {
    const val = sample[key];
    const isNum = typeof val === "number";
    const isDate = typeof val === "string" && (val.includes("-") || val.includes("/")) && !isNaN(Date.parse(val));
    const isCurrency = isNum && (key.toLowerCase().includes("rev") || key.toLowerCase().includes("price") || key.toLowerCase().includes("cost") || key.toLowerCase().includes("arr") || key.toLowerCase().includes("mrr") || key.toLowerCase().includes("spend") || key.toLowerCase().includes("profit"));
    const isPercent = isNum && (key.toLowerCase().includes("rate") || key.toLowerCase().includes("margin") || key.toLowerCase().includes("growth") || key.toLowerCase().includes("percent") || key.toLowerCase().includes("nrr"));

    return {
      key,
      label: key.replace(/([A-Z])/g, " $1").replace(/_/g, " ").trim(),
      type: isNum ? "number" : isDate ? "date" : "string",
      format: isCurrency ? "currency" : isPercent ? "percent" : isNum ? "number" : "badge",
    };
  });

  const numCols = columns.filter((c) => c.type === "number");
  const strCols = columns.filter((c) => c.type === "string");
  const dateCols = columns.filter((c) => c.type === "date" || c.key.toLowerCase().includes("month") || c.key.toLowerCase().includes("date") || c.key.toLowerCase().includes("period"));

  return {
    id: `custom-${Date.now()}`,
    name: name.replace(/\.[^/.]+$/, ""),
    description: `Custom dataset containing ${rows.length} records and ${columns.length} columns.`,
    category: "User Uploaded",
    columns,
    rows,
    dateColumn: dateCols[0]?.key || strCols[0]?.key,
    primaryValueColumn: numCols[0]?.key,
    secondaryValueColumn: numCols[1]?.key,
    categoryColumn: strCols[0]?.key,
  };
}
