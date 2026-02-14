# FinPipe Architecture Migration Guide

## What Needs to Change

You've correctly identified that the current implementation doesn't match the real FinPipe architecture. Here's exactly what needs to happen:

## Critical Changes

### 1. Backend Server (PRIORITY 1)

**Replace your `run_server.py` with the corrected version:**

```bash
cd ~/Desktop/finpipe
cp /path/to/corrected_backend_server.py run_server.py
pip install python-dateutil --break-system-packages
python run_server.py
```

**New Endpoints Provided:**
- ✅ `GET /api/data-availability` - Check if client has any data
- ✅ `GET /api/periods?period_type=month` - Get available periods with data
- ✅ `GET /api/summary?period_type=month&period_value=2024-01` - Period-based aggregation
- ✅ `GET /api/variance?period_type=month&period_value=2024-01` - Variance with optional budgets
- ✅ `POST /api/uploads` - Upload CSV (adds to cumulative dataset)
- ✅ `POST /api/runs` - Trigger pipeline (processes ALL data)

### 2. Frontend API Client

The API client already expects these endpoints, but needs period parameters added.

### 3. All Dashboard Pages Need Period Selector

Every page that shows metrics must include:

```tsx
import { PeriodSelector } from "@/components/ui/period-selector";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";

const [periodType, setPeriodType] = useState<"month" | "quarter" | "year">("month");
const [periodValue, setPeriodValue] = useState("2024-01");

// Get available periods from backend
const { data: availablePeriods } = useQuery({
  queryKey: ["periods", clientId, periodType],
  queryFn: () => apiClient.getPeriods(clientId, periodType),
});

// Get data for selected period
const { data: summary } = useQuery({
  queryKey: ["summary", clientId, periodType, periodValue],
  queryFn: () => apiClient.getSummary(clientId, periodType, periodValue),
});

return (
  <>
    <PeriodSelector
      periodType={periodType}
      periodValue={periodValue}
      onPeriodTypeChange={setPeriodType}
      onPeriodValueChange={setPeriodValue}
      availablePeriods={availablePeriods || []}
    />
    
    {/* Rest of page */}
  </>
);
```

### 4. Variance Page - Handle Null Budgets

```tsx
{variance.budget === null ? (
  <td className="text-muted-foreground text-center">—</td>
) : (
  <td className="text-right tabular-nums">
    {formatCurrency(variance.budget)}
  </td>
)}

{/* Show warning banner if no budgets exist */}
{variance.every(v => v.budget === null) && (
  <div className="p-4 rounded-lg bg-amber-500/10 border border-amber-500/20">
    <p className="text-sm text-amber-600 dark:text-amber-400">
      Budget data not provided. Contact your admin to set up budgets for variance analysis.
    </p>
  </div>
)}
```

### 5. Empty States Everywhere

```tsx
import { EmptyState } from "@/components/ui/empty-state";

// Check data availability first
const { data: availability } = useQuery({
  queryKey: ["data-availability", clientId],
  queryFn: () => apiClient.getDataAvailability(clientId),
});

if (!availability?.has_data) {
  return <EmptyState type="no-data" />;
}

// Check period-specific data
if (summary && !summary.has_data) {
  return <EmptyState type="no-period-data" />;
}
```

## Testing the Correct Architecture

### Step 1: Upload Multiple Files

```bash
# Create test CSVs for different months
echo "Date,Description,Amount
2024-01-15,Office Supplies,-450.00
2024-01-20,Client Payment,5000.00
2024-01-25,Rent,-1200.00" > january.csv

echo "Date,Description,Amount
2024-02-10,Software License,-299.00
2024-02-15,Client Payment,4500.00
2024-02-28,Utilities,-180.00" > february.csv

echo "Date,Description,Amount
2024-03-05,Marketing,-850.00
2024-03-12,Client Payment,6200.00
2024-03-30,Office Rent,-1200.00" > march.csv
```

Upload all 3 via the frontend Uploads page.

### Step 2: Verify Cumulative Data

After uploading all 3 files:

1. Go to Overview
2. Select "Month: 2024-01" → See only January data
3. Select "Month: 2024-02" → See only February data
4. Select "Quarter: Q1 2024" → See Jan+Feb+Mar combined
5. Select "Year: 2024" → See entire year

**Expected Behavior:**
- Total transactions changes based on period
- Classification totals recalculate per period
- Charts update to show selected period only
- All data comes from backend aggregations

### Step 3: Verify Null Budget Handling

The variance page should show:
- Actual spending (from backend)
- Budget column with "—" (null)
- No variance calculations (can't compute without budget)
- Banner: "Budget data not provided"

### Step 4: Test Large Dataset

Upload a CSV with 10,000 transactions:

```python
import pandas as pd
import random
from datetime import datetime, timedelta

# Generate 10,000 transactions
transactions = []
start_date = datetime(2024, 1, 1)

for i in range(10000):
  date = start_date + timedelta(days=random.randint(0, 365))
  amount = random.uniform(-5000, 10000)
  desc = random.choice(["Office Supplies", "Client Payment", "Rent", "Utilities", "Software"])
  
  transactions.append({
    "Date": date.strftime("%Y-%m-%d"),
    "Description": desc,
    "Amount": f"{amount:.2f}"
  })

df = pd.DataFrame(transactions)
df.to_csv("large_dataset.csv", index=False)
```

Upload this file. The frontend should:
- ✅ NOT load all 10,000 rows into memory
- ✅ Request only period summaries from backend
- ✅ Display aggregated metrics quickly
- ✅ Not freeze or crash

## What Success Looks Like

### ✅ Correct Behavior:

1. User uploads `january.csv` (2,500 txns)
2. Dashboard shows: "1 upload, 2,500 total transactions"
3. User uploads `february.csv` (2,800 txns)
4. Dashboard shows: "2 uploads, 5,300 total transactions" ← Cumulative
5. User selects "Month: 2024-01"
6. Summary shows: "2,500 transactions, $X spent" ← January only
7. User selects "Month: 2024-02"
8. Summary shows: "2,800 transactions, $Y spent" ← February only
9. User selects "Quarter: Q1 2024"
10. Summary shows: "5,300 transactions, $Z spent" ← Jan+Feb combined

### ❌ Incorrect Behavior (Old Model):

1. User uploads CSV
2. Frontend parses it
3. Frontend calculates totals
4. Results only show that one file
5. No period filtering
6. No cumulative data

## Quick Start: Minimal Changes

If you want to keep most of the UI but fix the architecture:

**1. Replace backend:**
```bash
cp corrected_backend_server.py ~/Desktop/finpipe/run_server.py
cd ~/Desktop/finpipe
source venv/bin/activate
pip install python-dateutil --break-system-packages
python run_server.py
```

**2. Add period selector to Overview page:**
```tsx
// At the top of the page
const [period, setPeriod] = useState({ type: "month", value: "2024-01" });
const { data: periods } = useQuery(...);

<PeriodSelector 
  periodType={period.type}
  periodValue={period.value}
  onPeriodTypeChange={(type) => setPeriod({...period, type})}
  onPeriodValueChange={(value) => setPeriod({...period, value})}
  availablePeriods={periods || []}
/>
```

**3. Update all metric queries to include period:**
```tsx
const { data: summary } = useQuery({
  queryKey: ["summary", clientId, period.type, period.value],
  queryFn: () => apiClient.getSummary(clientId, period.type, period.value),
});
```

**4. Handle null budgets in Variance page:**
```tsx
{variance.budget === null ? "—" : formatCurrency(variance.budget)}
```

That's it! The backend now does all the work correctly.

## Files Provided

1. ✅ `corrected_backend_server.py` - Complete backend with period aggregations
2. ✅ `ARCHITECTURE.md` - Full architecture documentation
3. ✅ `components/ui/period-selector.tsx` - Period filtering component
4. ✅ `components/ui/empty-state.tsx` - No-data state component
5. ✅ Updated types in `lib/types.ts`

## Next Steps

1. Read `ARCHITECTURE.md` carefully
2. Replace your backend with `corrected_backend_server.py`
3. Test with 3 CSV files from different months
4. Verify period filtering works
5. Check that totals are cumulative across uploads
6. Confirm budgets show as null (not hardcoded)

The key insight: **FinPipe is a multi-period financial data warehouse, not a CSV analyzer.**
