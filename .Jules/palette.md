## 2026-01-30 - Accessibility Gaps in Auth Forms
**Learning:** Authentication forms often contain icon-only buttons (like password toggles) that miss `aria-label` attributes, making them inaccessible to screen reader users. This is a common pattern that needs explicit attention during development.
**Action:** Always verify icon-only buttons have an `aria-label` and visible focus states for keyboard navigation.
