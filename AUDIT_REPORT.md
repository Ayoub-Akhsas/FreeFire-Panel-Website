# Hidden Issues Audit Report

## 1. Clean Code: Dead/Unused Items
- **Issue:** Several components use standard `<img>` tags instead of Next.js `next/image`.
- **Location:** `src/app/profile/downloads/page.tsx`, `src/components/downloads/DownloadCenterModal.tsx`, `src/components/profile/tickets/ProfileTicketChatClient.tsx`, `src/components/settings/tickets/SettingsTicketChatClient.tsx`, etc.
- **Action:** Replace `<img>` tags with `<Image />` from `next/image` to support automatic optimization (size, format, lazy loading).
- **Impact:** Significant improvement in page load performance and reduced bandwidth usage for users.

## 2. Performance Bottlenecks
- **Issue:** Lack of `loading="lazy"` and `priority` optimization on static assets.
- **Location:** Throughout `src/components/`.
- **Action:** Add `loading="lazy"` to non-critical images or switch to `next/image`.
- **Impact:** Higher Core Web Vitals (Largest Contentful Paint) and smoother initial page loads.

## 3. Security Gaps
- **Issue:** Reliance on `credentials: "same-origin"` or `include` in client-side `fetch` calls.
- **Location:** `src/components/auth/UserMenu.tsx`, `src/components/settings/products/ProductsManagement.tsx`, etc.
- **Action:** Review all API route handlers (`src/app/api/`) to ensure they explicitly check for server-side sessions/tokens (`requireAuth` or similar) and do not rely solely on the UI-level `fetch` configuration.
- **Impact:** Ensures robust API protection, preventing unauthorized access even if the client configuration is modified or bypassed.

## 4. Consistency Check
- **Issue:** Inconsistent API naming. Some use `api/admin/...` while others mix `api/auth/...`.
- **Location:** `src/app/api/`.
- **Action:** Establish a clear API structure. (e.g., `api/v1/...`). Ensure consistent HTTP verb usage (GET for fetch, POST for action/creation, PATCH for updates, DELETE for removal).
- **Impact:** Reduces cognitive load for developers and ensures more maintainable, predictable API endpoints.

## 5. Broken Paths/References
- **Issue:** Several hardcoded strings like `"/api/auth/me"` are spread across multiple components.
- **Location:** `src/components/auth/UserMenu.tsx`, `src/components/notifications/NotificationsBell.tsx`, `src/components/profile/ProfilePage.tsx`, `src/components/support/LiveSupportFab.tsx`.
- **Action:** Centralize API URL definitions into a single constant file (e.g., `src/lib/apiConstants.ts`).
- **Impact:** Prevents broken links if an endpoint is renamed, making refactoring safer and easier.

---
*Note: This audit identifies potential smells rather than immediate runtime errors. Fixing these items will improve long-term maintainability, security, and performance.*
