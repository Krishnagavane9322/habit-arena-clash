## 2026-01-26 - [Icon Button Accessibility]
**Learning:** Icon-only buttons (like notification bells and logout buttons) are common in this app but often lack ARIA labels, making them invisible to screen readers. Adding dynamic labels (e.g., including unread counts) provides context that even sighted users miss.
**Action:** Always check for `size="icon"` or similar props and ensure an `aria-label` is present. For empty states, a visual icon + text combo is more engaging than text alone.
