## 2024-05-22 - Auth Form Accessibility
**Learning:** Found critical accessibility gaps in Auth forms (missing label associations, icon-only buttons without names). The project uses shadcn/ui but hasn't enforced a11y via linting.
**Action:** Always check `id` linkage on shadcn `Input` components and manually add `aria-label` to custom icon buttons.
