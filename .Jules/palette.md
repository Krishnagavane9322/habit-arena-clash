## 2025-02-18 - Tooltips on Dropdown Triggers
**Learning:** When combining `Tooltip` and `DropdownMenu` on the same trigger, wrap `DropdownMenuTrigger` (with `asChild`) inside `TooltipTrigger` (with `asChild`) to ensure both interactions work and accessibility attributes are passed correctly to the underlying component.
**Action:** Use this nesting pattern for all icon-only buttons that trigger dropdowns.
