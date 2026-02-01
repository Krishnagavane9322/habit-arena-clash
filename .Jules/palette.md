# PALETTE'S JOURNAL - CRITICAL LEARNINGS ONLY

## 2025-02-18 - Authentication Forms Accessibility
**Learning:** Icon-only buttons (like password visibility toggles) in authentication forms are a common accessibility gap, often missing ARIA labels and visible focus states, making them unusable for screen reader and keyboard users.
**Action:** Always verify "adornment" buttons in input fields for `aria-label` and `focus-visible` styles during UX reviews.
