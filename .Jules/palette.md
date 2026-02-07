## 2025-02-15 - Dynamic ARIA Labels for Notifications

**Learning:** When using notification badges with counts, visual users immediately understand "3 unread". However, screen reader users only hear "Notifications" if the count isn't explicitly included in the accessible name. Including the count directly in the `aria-label` (e.g., "Notifications (3 unread)") ensures parity of information.

**Action:** Whenever implementing a badge component that conveys status or quantity, dynamically update the parent interactive element's `aria-label` to include this information.
