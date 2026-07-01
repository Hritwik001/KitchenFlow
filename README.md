# KitchenFlow

KitchenFlow is a premium restaurant kitchen operations dashboard built with Next.js, React, TypeScript, Tailwind CSS, and lucide-react.

It is designed as a portfolio-grade product UI for high-volume restaurants where chefs, expediters, and managers need to track live tickets, station load, service health, and order details without visual clutter.

## Product Experience

- Live kitchen ticket board with New, Fire, Plating, and Ready lanes.
- Priority, station, and search filters for fast service-time scanning.
- Interactive ticket selection with a focused order detail panel.
- One-click order progression through the kitchen workflow.
- Station pulse cards for load, ticket count, and next send timing.
- Service intelligence panel for delay risk, VIP/allergy visibility, and pacing.
- Chef board with station ownership and live workload cues.
- Premium motion system using lightweight opacity and transform transitions.

## Tech Stack

- Next.js App Router
- React
- TypeScript
- Tailwind CSS
- lucide-react icons

## Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:3000` in your browser. If another project is already using port 3000, Next.js will automatically offer the next available port.

## Quality Checks

```bash
npm run lint
npm run build
```

Both commands should pass before deployment.
