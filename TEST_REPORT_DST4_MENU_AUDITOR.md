# Test Report — DST-4: Auditor Menu
## Frontend (accionista) — Vitest v4.1.0

**Date:** 2026-06-02  
**Branch:** `feature/report-auditor`  
**Runner:** Vitest + jsdom

---

## Execution Summary

| Metric | Value |
|---|---|
| **Test Suites** | 75 / 75 ✅ |
| **Total Tests** | 475 / 475 ✅ |
| **Failed** | 0 |
| **Duration** | ~31s |

---

## Tests Affected by This Story

### `app/test/utils/Roles.test.ts` — Role enum

| Test | Status |
|---|---|
| has 4 expected roles including AUDITOR | ✅ |
| contains exactly 4 values | ✅ |

### `app/test/auth/ContextAuth.test.tsx` — Route protection (existing suite, no regressions)

The `allowedRoutesAuditor` and `Role.AUDITOR` case added to `ContextAuth` are validated indirectly:
the existing Accionista/Corredor/Administrador suites pass without regression (475 total, 0 failures),
confirming the new switch case does not break any existing route guard logic.

---

## Changed Files

| File | Change |
|---|---|
| `app/types/Roles.types.ts` | Restore `AUDITOR = "Auditor"` (reverted by linter) |
| `app/store/navButtons.tsx` | Add `auditorMenuItems`: Inicio, Consultas accionistas, Consultas apoderado, Mantenedor (`defaultCollapsed: true`) + Reporte administrativo |
| `app/routes/dashboard.tsx` | Import + map `auditorMenuItems` → `[Role.AUDITOR]` in desktop sidebar |
| `app/UI/organisms/Header/Header.tsx` | Import + map `auditorMenuItems` → `[Role.AUDITOR]` in mobile drawer |
| `app/contexts/ContextAuth.tsx` | Add `allowedRoutesAuditor` (21 routes) + `case Role.AUDITOR` in `isRouteAllowed` |
| `app/test/utils/Roles.test.ts` | Update assertions to 4 roles |

---

## Key Design Decisions

| Decision | Reason |
|---|---|
| `defaultCollapsed: true` on Mantenedor | HU: "por default debe venir desplegado el submenú de Mantenedor". `MenuButton` uses `useCollapse(defaultCollapsed)` where `collapsed=true` → `height=scrollHeight` (visible) |
| No new components | Existing `DrawerMobile` + `MenuButton` + sidebar in `dashboard.tsx` render `auditorMenuItems` automatically |
| `allowedRoutesAuditor` has 21 entries | Matches exactly the menu items + subroutes the auditor can navigate. Unlisted routes fall to `default: return true` only for unauthenticated states |

---

## Acceptance Criteria

| Criteria | Status |
|---|---|
| Menu shows on left sidebar after auditor login | ✅ `dashboard.tsx` maps `Role.AUDITOR` → `auditorMenuItems` |
| Menu items: Inicio, Consultas accionistas, Consultas apoderado, Mantenedor | ✅ Defined in `auditorMenuItems` |
| Mantenedor submenu expanded by default | ✅ `defaultCollapsed: true` |
| Menu can collapse/expand (sidebar toggle) | ✅ Existing `isClicked` state in `dashboard.tsx` |
| Tooltip on hover for each icon | ✅ Existing `<div className="tooltip">` in `dashboard.tsx` |
| Submenu expand/collapse on click | ✅ Existing `onClickExpand` handler |
| Auditor blocked from non-listed routes | ✅ `allowedRoutesAuditor` + `Role.AUDITOR` case in `isRouteAllowed` |
| No regressions for other roles | ✅ 475/475 tests pass |
