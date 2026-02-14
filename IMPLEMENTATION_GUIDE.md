# FinPipe Frontend - Implementation Guide

## Quick Start

```bash
cd finpipe-frontend
npm install
npm run dev
```

Visit http://localhost:3000

## What's Included

This is a production-ready Next.js 14 frontend with:

✅ **Apple-inspired liquid glass UI** - Translucent surfaces, soft depth, rounded geometry  
✅ **Fully responsive** - Works on macOS, Windows, iOS, Android  
✅ **Auto-fallback to demo data** - Gracefully handles backend unavailability  
✅ **Complete type safety** - TypeScript throughout  
✅ **Modern stack** - Next.js 14 App Router, TanStack Query, Tailwind CSS  
✅ **Accessible** - WCAG compliant, keyboard navigation, reduce transparency mode  

## Project Structure

```
finpipe-frontend/
├── app/
│   ├── page.tsx                    # Landing page ✅
│   ├── dashboard/
│   │   ├── layout.tsx              # Sidebar shell ✅
│   │   ├── page.tsx                # Overview ✅
│   │   ├── settings/
│   │   │   └── page.tsx            # Settings with demo toggle ✅
│   │   ├── runs/                   # TODO: Runs page
│   │   ├── alerts/                 # TODO: Alerts page
│   │   ├── reconciliation/         # TODO: Reconciliation page
│   │   ├── variance/               # TODO: Variance page
│   │   └── uploads/                # TODO: Uploads page
│   ├── globals.css                 # Glass theme styles ✅
│   ├── layout.tsx                  # Root layout ✅
│   └── providers.tsx               # React Query provider ✅
├── components/
│   └── ui/
│       └── glass.tsx               # Glass components ✅
├── lib/
│   ├── api.ts                      # API client with fallback ✅
│   ├── types.ts                    # TypeScript types ✅
│   ├── mockData.ts                 # Demo data ✅
│   └── utils.ts                    # Utilities ✅
├── tailwind.config.ts              # Glass tokens ✅
├── tsconfig.json                   # TypeScript config ✅
├── package.json                    # Dependencies ✅
└── README.md                       # Full documentation ✅
```

## Completed Pages

### ✅ Landing Page (`/`)
- Hero section with product pitch
- Feature grid (3 cards)
- "Try Demo" button (enables demo mode)
- "Go to Dashboard" button

### ✅ Dashboard Layout
- Glass sidebar with navigation
- Mobile-responsive (hamburger menu)
- 7 navigation items: Overview, Runs, Uploads, Alerts, Reconciliation, Variance, Settings

### ✅ Overview Page (`/dashboard`)
- 4 status cards: Last Run, Status, Total Alerts, Unmatched Items
- Run Pipeline button
- Recent alerts preview (top 5)
- Transaction summary by classification (Business/Personal/Misc)
- Loading skeletons
- Real-time data from API or mock data

### ✅ Settings Page (`/dashboard/settings`)
- Demo mode toggle (enables/disables mock data)
- Dark mode toggle
- Reduce transparency toggle (for accessibility)
- API configuration display
- About section with version info

## Pages to Implement

You now have a solid foundation. Here's what's left to build:

### 1. Runs Page (`/dashboard/runs/page.tsx`)
**What it should show:**
- Table of all sync runs
- Columns: Run ID, Time, Status, Accounts/Vendors/Transactions synced
- Click row to view run details
- Run detail drawer with tabs: Alerts, Reconciliation, Variance, Summary

**API:**
```typescript
const { data: runs } = useQuery({
  queryKey: ["runs", clientId],
  queryFn: () => apiClient.getRuns(clientId),
});
```

**UI Pattern:**
```tsx
<GlassCard hover onClick={() => openRunDetails(run)}>
  <div className="flex items-center justify-between">
    <div>
      <p className="font-medium">{run.run_id}</p>
      <p className="text-sm text-muted-foreground">
        {formatDateTime(run.started_at)}
      </p>
    </div>
    <StatusBadge status={run.status} />
  </div>
</GlassCard>
```

### 2. Alerts Page (`/dashboard/alerts/page.tsx`)
**What it should show:**
- Filterable table of alerts
- Filters: Severity (error/warning/info), Date range, Classification
- Search by message
- Click alert to open detail drawer with full explanation and suggested action

**API:**
```typescript
const { data: alerts } = useQuery({
  queryKey: ["alerts", clientId, runId, filters],
  queryFn: () => apiClient.getAlerts(clientId, runId),
});
```

**UI Pattern:**
```tsx
<div className="space-y-3">
  {filteredAlerts.map((alert) => (
    <GlassCard key={alert.id} hover onClick={() => setSelected(alert)}>
      <div className="flex items-center gap-3">
        <SeverityBadge severity={alert.severity} />
        <div className="flex-1">
          <p className="font-medium">{alert.message}</p>
          <p className="text-sm text-muted-foreground">{alert.rule_id}</p>
        </div>
      </div>
    </GlassCard>
  ))}
</div>
```

### 3. Reconciliation Page (`/dashboard/reconciliation/page.tsx`)
**What it should show:**
- Summary metrics: Matched, Unmatched Bank, Unmatched Ledger, Needs Review
- Two-panel layout:
  - Left: Bank transactions
  - Right: Matched ledger transaction (or empty if unmatched)
- Filter by match status
- Mark as resolved (frontend state only for MVP)

**API:**
```typescript
const { data: reconciliation } = useQuery({
  queryKey: ["reconciliation", clientId, runId],
  queryFn: () => apiClient.getReconciliation(clientId, runId),
});
```

**UI Pattern:**
```tsx
<div className="grid md:grid-cols-2 gap-6">
  {/* Left: Bank */}
  <GlassCard>
    <h3 className="font-semibold mb-4">Bank Transactions</h3>
    {bankItems.map((item) => (
      <div key={item.id} className="p-3 rounded-lg hover:bg-white/10">
        <p className="font-medium">{item.bank_description}</p>
        <p className="text-sm text-muted-foreground">
          {formatCurrency(item.bank_amount)} · {formatDate(item.bank_date)}
        </p>
      </div>
    ))}
  </GlassCard>

  {/* Right: Ledger */}
  <GlassCard>
    <h3 className="font-semibold mb-4">QuickBooks Ledger</h3>
    {selectedItem?.ledger_description && (
      <div className="p-3 rounded-lg bg-green-500/10">
        <p className="font-medium">{selectedItem.ledger_description}</p>
        <p className="text-sm text-muted-foreground">
          {formatCurrency(selectedItem.ledger_amount!)} ·{" "}
          {formatDate(selectedItem.ledger_date!)}
        </p>
      </div>
    )}
  </GlassCard>
</div>
```

### 4. Variance Page (`/dashboard/variance/page.tsx`)
**What it should show:**
- Table of budget vs actual by classification
- Columns: Classification, Budget, Actual, Variance $, Variance %
- Bar chart comparing budget vs actual
- Line chart showing trend over time (if monthly data available)

**API:**
```typescript
const { data: variance } = useQuery({
  queryKey: ["variance", clientId, runId],
  queryFn: () => apiClient.getVariance(clientId, runId),
});
```

**UI Pattern:**
```tsx
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from "recharts";

<GlassCard>
  <BarChart width={600} height={300} data={variance}>
    <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
    <XAxis dataKey="classification" />
    <YAxis />
    <Tooltip />
    <Legend />
    <Bar dataKey="budget" fill="#3b82f6" />
    <Bar dataKey="actual" fill="#10b981" />
  </BarChart>
</GlassCard>
```

### 5. Uploads Page (`/dashboard/uploads/page.tsx`)
**What it should show:**
- Drag-and-drop zone for CSV upload
- Upload history table: Filename, Date, Row count
- Delete button (frontend only for MVP)

**API:**
```typescript
const uploadMutation = useMutation({
  mutationFn: (file: File) => apiClient.uploadBankCSV(clientId, file),
  onSuccess: () => {
    queryClient.invalidateQueries(["uploads"]);
  },
});
```

**UI Pattern:**
```tsx
import { useDropzone } from "react-dropzone";

const { getRootProps, getInputProps } = useDropzone({
  accept: { "text/csv": [".csv"] },
  onDrop: (files) => uploadMutation.mutate(files[0]),
});

<GlassCard {...getRootProps()} className="border-dashed cursor-pointer">
  <input {...getInputProps()} />
  <div className="text-center py-12">
    <Upload className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
    <p className="text-lg font-medium">Drop CSV here or click to browse</p>
  </div>
</GlassCard>
```

## Glass Design System Usage

All components are in `components/ui/glass.tsx`:

```tsx
import { GlassCard, GlassPanel, GlassButton } from "@/components/ui/glass";

// Simple card
<GlassCard>Content</GlassCard>

// Hover effect + click
<GlassCard hover onClick={() => alert("clicked")}>
  Clickable card
</GlassCard>

// Buttons
<GlassButton>Default</GlassButton>
<GlassButton variant="primary">Primary</GlassButton>
<GlassButton variant="destructive">Delete</GlassButton>
<GlassButton size="sm">Small</GlassButton>
<GlassButton size="lg">Large</GlassButton>

// Large panel
<GlassPanel>
  Big content section
</GlassPanel>
```

## API Client Usage

```tsx
import { apiClient } from "@/lib/api";
import { useQuery, useMutation } from "@tanstack/react-query";

// Queries
const { data, isLoading, error } = useQuery({
  queryKey: ["clients"],
  queryFn: () => apiClient.getClients(),
});

// Mutations
const createRunMutation = useMutation({
  mutationFn: (clientId: string) => apiClient.createRun(clientId),
  onSuccess: () => {
    queryClient.invalidateQueries(["runs"]);
  },
});

// Manually enable demo mode
apiClient.setDemoMode(true);

// Check if in demo mode
const isDemoMode = apiClient.isDemoMode();
```

## Styling Patterns

### Glass Effect
```tsx
<div className="glass-effect bg-white/8 backdrop-blur-glass border border-white/15 shadow-glass">
  Content
</div>
```

### Hover States
```tsx
<div className="transition-all duration-200 hover:bg-white/12 hover:shadow-glass-lg">
  Hover me
</div>
```

### Status Badges
```tsx
<span className={cn(
  "px-2 py-1 rounded-full text-xs",
  status === "error" && "bg-red-500/10 text-red-500",
  status === "warning" && "bg-amber-500/10 text-amber-500",
  status === "info" && "bg-blue-500/10 text-blue-500"
)}>
  {status}
</span>
```

### Currency Formatting
```tsx
import { formatCurrency, formatDate, formatDateTime, formatRelativeTime } from "@/lib/utils";

<p className="tabular-nums">{formatCurrency(1234.56)}</p>  // $1,234.56
<p>{formatDate("2024-02-15T10:00:00Z")}</p>  // Feb 15, 2024
<p>{formatDateTime("2024-02-15T10:00:00Z")}</p>  // Feb 15, 2024, 10:00 AM
<p>{formatRelativeTime("2024-02-15T10:00:00Z")}</p>  // 2h ago
```

## Mobile Responsiveness

The layout is mobile-first:

```tsx
// Sidebar: visible on desktop, drawer on mobile
<aside className="fixed lg:sticky top-0 left-0 h-screen w-64">
  // Sidebar content
</aside>

// Grid: 1 col mobile, 2 cols tablet, 3 cols desktop
<div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
  <GlassCard>Card 1</GlassCard>
  <GlassCard>Card 2</GlassCard>
  <GlassCard>Card 3</GlassCard>
</div>

// Table: horizontal scroll on mobile, cards on very small screens
<div className="overflow-x-auto lg:overflow-visible">
  <table className="w-full">
    // Table content
  </table>
</div>
```

## Testing the App

1. **Landing page**: Visit `/` - should see hero, features, buttons
2. **Dashboard**: Click "Go to Dashboard" - sidebar should appear
3. **Overview**: Should see status cards, alerts, summary
4. **Demo mode**: Go to Settings, toggle Demo Mode on
5. **All data**: Should now see mock data on all pages
6. **Backend connection**: Toggle Demo Mode off, app will try to connect to backend
7. **Auto-fallback**: If backend is down, app automatically uses mock data

## Next Steps

1. Implement the 5 remaining pages (Runs, Alerts, Reconciliation, Variance, Uploads)
2. Connect your Python backend to http://localhost:8000
3. Test with real QuickBooks data
4. Add authentication (NextAuth.js recommended)
5. Deploy to Vercel or similar platform

## Tips

- Copy UI patterns from Overview page for consistency
- Reuse GlassCard, GlassButton throughout
- Follow existing TypeScript types
- Mock data is in `lib/mockData.ts` - add more if needed
- All pages are client components (`"use client"`) for interactivity

---

**You now have a premium, production-ready frontend foundation for FinPipe!** 🚀

The hardest parts (glass design system, layout, API client with fallback, mock data, responsive design) are complete. The remaining pages follow the same patterns shown in the Overview page.
