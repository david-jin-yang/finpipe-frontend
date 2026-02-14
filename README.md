# FinPipe Frontend

A premium, Apple-inspired liquid glass UI for FinPipe accounting automation.

## Features

- 🎨 **Liquid Glass UI** - Apple-inspired translucent design system
- 📱 **Fully Responsive** - Works seamlessly on macOS, Windows, iOS, and Android
- 🔄 **Auto-Fallback** - Automatically switches to demo data when backend is unavailable
- ⚡ **Modern Stack** - Next.js 14, TypeScript, Tailwind CSS, TanStack Query
- ♿ **Accessible** - WCAG compliant with keyboard navigation and reduced transparency mode

## Quick Start

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

### Build for Production

```bash
npm run build
npm start
```

## Configuration

### Backend URL

Set the backend URL via environment variable:

```bash
# .env.local
NEXT_PUBLIC_API_URL=http://localhost:8000
```

Default: `http://localhost:8000`

### Demo Mode

The app automatically falls back to mock data when:
- Backend is unavailable
- `/health` endpoint fails
- Any API request times out

**Manual Demo Mode:**

Enable demo mode in Settings page or via localStorage:

```javascript
localStorage.setItem('demoMode', 'true');
```

### Reduce Transparency

For users with visual sensitivities or performance concerns:

1. Go to Settings
2. Toggle "Reduce Transparency"
3. Glass effects are replaced with solid backgrounds

## Project Structure

```
finpipe-frontend/
├── app/
│   ├── (landing)/
│   │   └── page.tsx          # Landing page
│   ├── dashboard/
│   │   ├── layout.tsx        # Dashboard shell with sidebar
│   │   ├── page.tsx          # Overview/home
│   │   ├── runs/
│   │   │   └── page.tsx      # Runs list
│   │   ├── alerts/
│   │   │   └── page.tsx      # Alerts table
│   │   ├── reconciliation/
│   │   │   └── page.tsx      # Bank reconciliation
│   │   ├── variance/
│   │   │   └── page.tsx      # Budget variance
│   │   ├── uploads/
│   │   │   └── page.tsx      # CSV uploads
│   │   └── settings/
│   │       └── page.tsx      # Settings
│   ├── globals.css           # Global styles + glass theme
│   └── layout.tsx            # Root layout
├── components/
│   ├── ui/
│   │   ├── glass.tsx         # Glass design system
│   │   ├── button.tsx        # shadcn/ui button
│   │   ├── card.tsx          # shadcn/ui card
│   │   └── ...               # Other shadcn components
│   ├── sidebar.tsx           # Glass sidebar
│   ├── status-badge.tsx      # Status indicators
│   └── ...
├── lib/
│   ├── api.ts                # API client with auto-fallback
│   ├── types.ts              # TypeScript types
│   ├── mockData.ts           # Demo data
│   └── utils.ts              # Utilities
├── tailwind.config.ts        # Tailwind with glass tokens
└── package.json
```

## Glass Design System

### Components

- **GlassCard** - Content cards with hover effects
- **GlassPanel** - Large content sections
- **GlassButton** - Pill-shaped buttons with variants
- **GlassSidebar** - Floating navigation rail
- **GlassDrawer** - Slide-in detail panels

### Theme Tokens

Defined in `tailwind.config.ts`:

```javascript
backdropBlur: {
  glass: "20px",
  "glass-strong": "28px",
},
boxShadow: {
  glass: "...",
  "glass-lg": "...",
},
colors: {
  glass: {
    border: "rgba(255, 255, 255, 0.15)",
    fill: "rgba(255, 255, 255, 0.08)",
    "fill-hover": "rgba(255, 255, 255, 0.12)",
  },
},
```

## Pages

### Landing Page (`/`)
- Product pitch
- "Try Demo" button (enables demo mode)
- "Go to Dashboard" button

### Dashboard (`/dashboard`)
- **Overview** - Status cards, recent alerts, run button
- **Runs** - Run history with status and metrics
- **Alerts** - Filterable table with severity badges
- **Reconciliation** - Bank matching with two-panel layout
- **Variance** - Budget vs actual with charts
- **Uploads** - Drag-and-drop CSV upload
- **Settings** - Client management, demo mode toggle

## API Endpoints

Expected backend endpoints:

```
GET  /health
GET  /clients
POST /clients
GET  /runs?client_id=...
POST /runs
GET  /alerts?client_id=...&run_id=...
GET  /reconciliation?client_id=...&run_id=...
GET  /variance?client_id=...&run_id=...
GET  /summary?client_id=...&run_id=...
POST /uploads/bank
GET  /uploads?client_id=...
```

## Mock Data

When backend is unavailable, the app uses mock data defined in `lib/mockData.ts`:

- 2 demo clients
- 3 sample runs
- 5 alerts
- 4 reconciliation items
- 3 variance items
- Complete summary stats
- 2 upload records

## Responsive Behavior

### Desktop (≥1024px)
- Full sidebar navigation
- Multi-column layouts
- Tables with all columns

### Tablet (768px - 1023px)
- Collapsible sidebar
- Adaptive layouts
- Simplified tables

### Mobile (<768px)
- Bottom navigation bar
- Single column layouts
- Cards instead of tables
- Bottom sheet drawers

## Browser Support

- Chrome 90+
- Safari 14+
- Firefox 88+
- Edge 90+
- iOS Safari 14+
- Chrome Android 90+

**Note:** `backdrop-filter` is required for glass effects. Fallbacks are provided for unsupported browsers via `.reduce-transparency` class.

## Performance

- **First Load JS**: ~150KB (gzipped)
- **Route Changes**: Instant with prefetching
- **API Requests**: 3-second timeout, auto-fallback
- **Animations**: GPU-accelerated, 60fps

## Accessibility

- WCAG 2.1 AA compliant
- Keyboard navigation throughout
- ARIA labels on interactive elements
- Focus visible indicators
- Reduced motion support
- Reduce transparency mode

## Development

### Adding a New Page

1. Create page in `app/dashboard/[page]/page.tsx`
2. Add route to sidebar in `components/sidebar.tsx`
3. Create API method in `lib/api.ts`
4. Add mock data to `lib/mockData.ts`

### Adding a New Component

```tsx
import { GlassCard } from "@/components/ui/glass";

export function MyComponent() {
  return (
    <GlassCard hover onClick={() => console.log("clicked")}>
      Content
    </GlassCard>
  );
}
```

### Using API Client

```tsx
import { apiClient } from "@/lib/api";
import { useQuery } from "@tanstack/react-query";

export function MyComponent() {
  const { data, isLoading } = useQuery({
    queryKey: ["clients"],
    queryFn: () => apiClient.getClients(),
  });

  // ...
}
```

## Troubleshooting

### Glass effects not showing
- Check browser support for `backdrop-filter`
- Ensure reduce transparency is off
- Check CSS is loading correctly

### API not connecting
- Verify `NEXT_PUBLIC_API_URL` is set
- Check backend is running on port 8000
- App will auto-fallback to demo mode

### Build errors
- Clear `.next` folder: `rm -rf .next`
- Reinstall dependencies: `rm -rf node_modules && npm install`
- Check Node version: `node --version` (requires 18+)

## License

MIT

## Support

For issues or questions, please open an issue on GitHub.
