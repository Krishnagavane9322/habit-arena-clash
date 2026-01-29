## 2024-05-24 - Accessible Input Adornments
**Learning:** Interactive elements inside inputs (like password toggles) are often overlooked for accessibility. They need explicit labels and focus states to be usable by screen readers and keyboard users.
**Action:** When adding icon-only buttons inside inputs, always add `aria-label`, `aria-pressed` (if toggle), and `focus-visible` styles to match the input's focus ring.
