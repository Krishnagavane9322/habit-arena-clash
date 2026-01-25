## 2024-05-22 - Form Accessibility Pattern
**Learning:** `Input` and `Label` components from shadcn/ui are often used without `id`/`htmlFor` association, relying only on visual proximity.
**Action:** Always verify label-input association when working on forms in this codebase. Add `id` to `Input` and matching `htmlFor` to `Label`.
