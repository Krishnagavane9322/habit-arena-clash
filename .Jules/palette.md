# Palette's Journal - Critical Learnings

## 2024-05-23 - Accessibility Gaps in Icon-Only Buttons
**Learning:** Icon-only buttons (like password toggles and notification bells) consistently lack `aria-label` and visible focus styles in this codebase.
**Action:** Systematically audit all icon-only interactions and enforce `aria-label` + `focus-visible` ring pattern.
