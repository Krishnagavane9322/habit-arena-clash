## 2024-05-22 - Icon-Only Buttons Missing Labels
**Learning:** Several core navigation and interaction components (NotificationBell, Navbar, BattleChat) use icon-only buttons without `aria-label`, making them inaccessible to screen readers.
**Action:** Systematically audit and add `aria-label` to all icon-only buttons using `size="icon"` or raw buttons with icons.
