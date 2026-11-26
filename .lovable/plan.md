# ClearBreath dashboard visual refresh

## Goal
Make the existing air-quality dashboard feel more engaging and current while preserving its public access, bilingual copy, data, and working controls.

## Design direction
Use a crisp, energetic civic-health dashboard: bright cool surfaces, confident green-teal structure, sky-blue and citrus accents, and the existing pollutant-risk colors. Give the air-quality reading a stronger visual focal point, improve section rhythm and chart clarity, and use restrained motion that respects reduced-motion preferences. Avoid adding marketing content, nested cards, or decorative imagery that competes with live data.

## Scope
- Refresh the shared theme tokens and page frame.
- Improve the visual hierarchy of the air-quality summary, forecast, household controls, plan, and indoor simulator.
- Keep English/Hindi content, calculations, provider behavior, and all interactions unchanged.
- Check the live preview at desktop and mobile widths for readability and overflow.

## Technical details
Use the existing Tailwind v4 semantic tokens in `src/styles.css`, the shared frame in `src/web/components/Layout.tsx`, and focused styling updates in the existing dashboard components. Keep interactive controls on the existing design-system components; no server, data, or dependency changes are planned.