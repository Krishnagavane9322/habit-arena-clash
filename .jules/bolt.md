## 2026-01-25 - [SPA Bundle Size Bottleneck]
**Learning:** The application was eagerly loading all 19+ page components in the main bundle, resulting in a ~800kB initial JS payload. This is a common anti-pattern in Vite/React apps if lazy loading isn't set up from the start.
**Action:** Use `React.lazy` and `Suspense` for all top-level route components to enable automatic code splitting by Vite.
