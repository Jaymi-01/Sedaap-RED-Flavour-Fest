# Sedaap Supreme — RED Flavour Fest

Event landing page built with **Next.js (App Router) + TypeScript + Framer Motion**.

```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm start
```

## Where to edit
- `src/lib/event.ts` — all copy, dates, lineup, card images, social links (swap placeholders here)
- `src/app/api/register/route.ts` — registration endpoint. It validates and acknowledges only;
  add persistence (DB / Google Sheet / email service) at the `TODO`.
- `public/img/` — optimized images extracted from the design

## Interactions
Staggered hero reveal · 3D mouse-tilt product pack · scroll-velocity marquees · live countdown + add-to-calendar ·
flip cards · self-drawing brush frames · scroll-linked cutlery/oil badges/rotating bowl · breathing warped banner ·
confetti on registration · scroll progress, floating CTA, back-to-top ring. Respects `prefers-reduced-motion`.
