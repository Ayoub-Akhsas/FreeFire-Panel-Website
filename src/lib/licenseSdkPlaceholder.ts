/**
 * Custom panel licenses are implemented server-side.
 *
 * - Admin UI: `GET` / `POST` `/api/licenses`, `PATCH`/`DELETE` `/api/licenses/[id]`, `POST` `/api/licenses/[id]/verify-test`
 * - Windows app: `POST` `/api/licenses/verify` (optional header `x-license-verify-secret` when `LICENSE_VERIFY_SECRET` is set)
 *
 * @see src/lib/licenses/panelLicenseService.ts
 */

export {};
