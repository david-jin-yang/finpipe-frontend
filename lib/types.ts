export interface Client {
  id: string;
  slug: string;
  name: string;
  realm_id?: string;
  created_at: string;
  updated_at: string;
}

export interface SyncRun {
  id: number;
  client_id: number;
  run_id: string;
  status: "running" | "completed" | "failed";
  started_at: string;
  ended_at?: string;
  accounts_synced: number;
  vendors_synced: number;
  transactions_synced: number;
  error_message?: string;
}

export interface Alert {
  id: number;
  client_id: number;
  entity_type: string;
  entity_id: number;
  rule_id: string;
  severity: "error" | "warning" | "info";
  message: string;
  created_at: string;
}

export interface ReconciliationItem {
  id: number;
  bank_transaction_id: number;
  transaction_line_id?: number;
  match_status: "matched" | "unmatched" | "needs_review";
  reason?: string;
  date_diff_days?: number;
  bank_date: string;
  bank_amount: number;
  bank_description: string;
  ledger_date?: string;
  ledger_amount?: number;
  ledger_description?: string;
}

export interface VarianceItem {
  classification: string;
  budget: number | null;
  actual: number;
  variance: number | null;
  variance_pct: number | null;
}

export interface Summary {
  period: string; // e.g. "2024-01", "Q1 2024", "2024"
  period_type: "month" | "quarter" | "year";
  total_transactions: number;
  total_amount: number;
  by_classification: {
    business: number;
    personal: number;
    misc: number;
  };
  alerts_count: {
    error: number;
    warning: number;
    info: number;
  };
  reconciliation_stats: {
    matched: number;
    unmatched: number;
    needs_review: number;
  };
}

export interface PeriodFilter {
  type: "month" | "quarter" | "year";
  value: string; // "2024-01", "Q1 2024", "2024"
}

export interface DataAvailability {
  has_data: boolean;
  earliest_date: string | null;
  latest_date: string | null;
  total_uploads: number;
  total_transactions: number;
}

export interface UploadHistory {
  id: number;
  client_id: number;
  filename: string;
  upload_date: string;
  row_count: number;
}

export type ClassificationLabel = "business" | "personal" | "misc";
export type Severity = "error" | "warning" | "info";
export type RunStatus = "running" | "completed" | "failed";
export type MatchStatus = "matched" | "unmatched" | "needs_review";
