# FinPipe Frontend Architecture

## Critical Understanding: What FinPipe Actually Is

FinPipe is **NOT** a single-file CSV analyzer.  
FinPipe is **NOT** a budgeting tool with hardcoded assumptions.  
FinPipe **IS** a multi-period, cumulative financial data pipeline with QuickBooks integration.

## Data Flow (Correct Model)

```
User uploads multiple CSV files over time
         ↓
Backend ingests & persists ALL transactions
         ↓
Backend performs:
  - Classification (business/personal/misc)
  - Reconciliation (bank ↔ QuickBooks)
  - Validation (data quality checks)
  - Anomaly detection
  - Period-based aggregation (monthly/quarterly/yearly)
         ↓
Frontend requests aggregated summaries for selected period
         ↓
Frontend visualizes backend-computed results
```

## Core Principles

### 1. Backend is Source of Truth
- Frontend **NEVER** calculates financial metrics
- Frontend **NEVER** aggregates transactions client-side
- Frontend **ONLY** displays what backend provides

### 2. Period-Based Analysis
- Data accumulates over time (months, quarters, years)
- All pages must support period filtering
- Charts show trends across multiple periods
- Single period view shows detailed breakdown

### 3. Optional Data Gracefully Handled
- Budgets may not exist → show "No budget data" state
- Period may have no data → show empty state
- QuickBooks may not be connected → reconciliation unavailable

### 4. Multi-Upload Model
- Users upload many CSV files
- Each upload adds to cumulative dataset
- Backend tracks upload history
- Processing happens after upload completes

## Frontend Responsibilities

### ✅ What Frontend DOES:
- Upload CSV files
- Trigger backend processing jobs
- Select analysis period (month/quarter/year)
- Request period-specific summaries from backend
- Visualize backend-provided aggregations
- Display alerts, reconciliation status, anomalies
- Show data availability states

### ❌ What Frontend DOES NOT Do:
- Parse CSV files (backend does this)
- Calculate totals, averages, variances
- Classify transactions
- Match bank transactions to ledger
- Detect anomalies
- Aggregate across periods
- Assume budgets exist
- Assume single-file workflow

## API Contract

### Required Backend Endpoints

```typescript
// Get data availability for a client
GET /api/data-availability?client_id={id}
→ { has_data, earliest_date, latest_date, total_uploads, total_transactions }

// Get available periods for filtering
GET /api/periods?client_id={id}&type={month|quarter|year}
→ ["2024-01", "2024-02", ...] or ["Q1 2024", "Q2 2024"] or ["2024", "2025"]

// Get period summary (backend-aggregated)
GET /api/summary?client_id={id}&period_type={type}&period_value={value}
→ {
    period, period_type,
    total_transactions, total_amount, total_revenue,
    by_classification: { business, personal, misc },
    alerts_count, reconciliation_stats,
    has_data
  }

// Get variance (budgets are OPTIONAL)
GET /api/variance?client_id={id}&period_type={type}&period_value={value}
→ [
    { classification, budget: null | number, actual, variance, variance_pct }
  ]

// Get alerts for period
GET /api/alerts?client_id={id}&period_type={type}&period_value={value}

// Get reconciliation for period
GET /api/reconciliation?client_id={id}&period_type={type}&period_value={value}

// Upload CSV (creates background job)
POST /api/uploads
→ { upload_id, status: "processing", row_count }

// Trigger pipeline run
POST /api/runs
→ { run_id, status: "started" }
```

## UI Components

### Global Period Selector
Every page with metrics must include:

```tsx
<PeriodSelector
  periodType={periodType}
  periodValue={periodValue}
  onPeriodTypeChange={setPeriodType}
  onPeriodValueChange={setPeriodValue}
  availablePeriods={availablePeriods}
/>
```

Available periods come from backend `/api/periods` endpoint.

### Empty States
Use `<EmptyState>` component for:
- No data uploaded yet
- No data for selected period
- Feature requires data that doesn't exist

### Data Availability Awareness
Every page checks data availability:

```tsx
const { data: availability } = useQuery({
  queryKey: ["data-availability", clientId],
  queryFn: () => apiClient.getDataAvailability(clientId),
});

if (!availability?.has_data) {
  return <EmptyState type="no-data" />;
}
```

## Page-Specific Requirements

### Overview Page
- Shows current period summary (defaults to current month)
- Period selector at top
- Cards: Total transactions, Total spend, Alerts, Reconciliation status
- Recent alerts (top 5)
- Classification breakdown (business/personal/misc)
- **NO hardcoded budgets**

### Variance Page
- Period selector required
- Table shows: Classification | Actual | Budget | Variance
- **Budget column may be empty/null** → show "—" or "No budget"
- If NO budgets exist for any classification → show banner: "Budget data not provided"
- Chart shows actual spending only (no budget bars if budgets are null)
- Insights only for actual spending trends

### Alerts Page
- Period filter required
- Paginated list (backend handles pagination)
- Filter by severity
- Search by message/rule
- Click for detail panel

### Reconciliation Page
- Period filter required
- Shows matches for that period
- Stats: matched/unmatched/needs review for period
- Two-panel layout (bank + ledger)
- Backend provides match status

### Uploads Page
- List ALL uploads across all time
- Show: filename, date, row count, processing status
- Multi-upload support
- Upload triggers backend processing job
- Show "Processing..." state while backend works

### Runs Page
- Shows pipeline execution history
- NOT tied to single upload
- Run processes all accumulated data
- Shows: run_id, status, timestamp, metrics
- User can trigger new run manually

## Performance Considerations

### Never Load All Transactions
```tsx
// ❌ WRONG - Loads everything
const { data: transactions } = useQuery({
  queryKey: ["transactions"],
  queryFn: () => apiClient.getAllTransactions(),
});

// ✅ CORRECT - Loads summary only
const { data: summary } = useQuery({
  queryKey: ["summary", period],
  queryFn: () => apiClient.getSummary(clientId, periodType, periodValue),
});
```

### Pagination Required
For any list view (alerts, reconciliation items):
```tsx
const [page, setPage] = useState(1);
const { data } = useQuery({
  queryKey: ["alerts", period, page],
  queryFn: () => apiClient.getAlerts(clientId, period, page, pageSize: 50),
});
```

## Example Correct Workflow

**User Journey:**
1. User creates client "Acme Corp"
2. User uploads `january.csv` (2,500 transactions)
3. Backend processes, stores all transactions
4. User uploads `february.csv` (2,800 transactions)
5. Backend processes, now has 5,300 total transactions
6. User goes to Overview, selects "Month: 2024-01"
7. Frontend calls `/api/summary?period_type=month&period_value=2024-01`
8. Backend returns aggregated summary for January only
9. Frontend displays: "2,500 transactions, $125,430 total spend"
10. User switches to "Quarter: Q1 2024"
11. Frontend calls `/api/summary?period_type=quarter&period_value=Q1 2024`
12. Backend aggregates Jan+Feb+Mar (if Mar uploaded)
13. Frontend displays quarterly view

**NOT:**
1. User uploads one CSV
2. Frontend parses CSV
3. Frontend calculates totals
4. Frontend shows results from that one file

## Migration from Previous Implementation

### What to Remove:
- Any client-side aggregation logic
- Hardcoded budget values
- Single-run assumptions
- Mock data that doesn't match multi-period model

### What to Add:
- Period selector on all metric pages
- Data availability checks
- Empty state components
- Backend period aggregation API calls
- Null-safe budget rendering

### What to Keep:
- Glass UI design system
- File upload functionality
- Alert/reconciliation detail views
- Charts (but feed them backend data only)

## Testing Checklist

- [ ] Upload 3 CSV files from different months
- [ ] Verify each upload increments total transaction count
- [ ] Switch between month/quarter/year views
- [ ] Verify metrics change based on period selection
- [ ] Upload file with no budgets → variance page shows "No budget data"
- [ ] Select period with no uploads → shows empty state
- [ ] Run pipeline → processes ALL accumulated data, not just last upload
- [ ] Check network tab → no large transaction list downloads

## Common Mistakes to Avoid

### ❌ Mistake 1: Assuming Single CSV Analysis
```tsx
// WRONG
<p>Analyzing {fileName} with {rowCount} transactions</p>
```

### ✅ Correct: Cumulative Dataset
```tsx
// CORRECT
<p>Analyzing all data: {totalTransactions} transactions from {totalUploads} files</p>
```

### ❌ Mistake 2: Hardcoded Budgets
```tsx
// WRONG
const budgets = { business: 50000, personal: 5000 };
```

### ✅ Correct: Backend-Provided Optional Budgets
```tsx
// CORRECT
{variance.budget === null ? (
  <span className="text-muted-foreground">—</span>
) : (
  formatCurrency(variance.budget)
)}
```

### ❌ Mistake 3: Client-Side Aggregation
```tsx
// WRONG
const total = transactions.reduce((sum, t) => sum + t.amount, 0);
```

### ✅ Correct: Backend Aggregation
```tsx
// CORRECT
const { data: summary } = useQuery({
  queryKey: ["summary", period],
  queryFn: () => apiClient.getSummary(clientId, periodType, periodValue),
});
<p>{formatCurrency(summary.total_amount)}</p>
```

## Conclusion

FinPipe is a **multi-period financial data pipeline**, not a CSV analyzer.

The frontend is a **presentation layer** that orchestrates backend jobs and visualizes backend-computed results.

All financial logic lives in the backend. The frontend's job is to make that data accessible and beautiful.
