export interface ColumnMetadata {
  key: string;
  label: string;
  type: "number" | "string" | "date" | "boolean";
  format?: "currency" | "percent" | "number" | "date" | "badge";
}

export type DataRow = Record<string, any>;

export interface Dataset {
  id: string;
  name: string;
  description: string;
  category: string;
  columns: ColumnMetadata[];
  rows: DataRow[];
  dateColumn?: string;
  primaryValueColumn?: string;
  secondaryValueColumn?: string;
  categoryColumn?: string;
  kpiDefinitions?: {
    totalRevenueKey?: string;
    growthKey?: string;
    costKey?: string;
    efficiencyKey?: string;
    retentionKey?: string;
  };
}

export interface MetricCardData {
  id: string;
  label: string;
  value: string | number;
  rawNumericValue?: number;
  changePercent?: number;
  changeDirection?: "positive" | "negative" | "neutral";
  subtext?: string;
  sparklineData?: number[];
  category?: "financial" | "growth" | "efficiency" | "customer";
}

export interface ChatMessage {
  id: string;
  sender: "user" | "ai";
  timestamp: string;
  text: string;
  keyMetrics?: Array<{ label: string; value: string; trend?: "up" | "down" | "neutral" }>;
  actionableInsights?: string[];
  suggestedFollowUps?: string[];
  chartSuggestion?: {
    type: "bar" | "line" | "area" | "pie";
    title: string;
    xKey: string;
    yKeys: string[];
    data?: any[];
  } | null;
  pinnedToReport?: boolean;
  appliedFilter?: Record<string, any>;
}

export interface ExecutiveReport {
  title: string;
  subtitle: string;
  author: string;
  generatedDate: string;
  datasetName: string;
  executiveSummary: string;
  strategicHighlights: string[];
  risksAndWatchouts: string[];
  recommendedInitiatives: string[];
  keyDrivers: Array<{ name: string; impact: string; direction: "positive" | "negative" | "neutral" }>;
  customNotes?: string;
  pinnedInsights?: ChatMessage[];
}

export interface DeepDiveAnalysis {
  analysis: string;
  rootCauses: string[];
  opportunities: string[];
  confidenceScore: number;
}

export interface FilterState {
  search: string;
  categoryFilter: string;
  dateRange: { start?: string; end?: string };
  numericRange: Record<string, { min?: number; max?: number }>;
  sortColumn?: string;
  sortDirection: "asc" | "desc";
}
