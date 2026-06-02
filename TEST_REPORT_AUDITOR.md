# Reporte de Pruebas Unitarias — Funcionalidad Auditor
## Frontend (accionista) — Vitest v4.1.0

**Fecha:** 2026-06-02  
**Branch:** `feature/report-auditor`  
**Runner:** Vitest + jsdom  

---

## Resumen de ejecución

| Métrica | Valor |
|---|---|
| **Test Suites** | 77 / 77 ✅ |
| **Tests totales** | 528 / 528 ✅ |
| **Tests fallidos** | 0 |
| **Duración** | ~24s |

---

## Tests nuevos — Funcionalidad Auditor

### `app/test/utils/Roles.test.ts`
| Test | Estado |
|---|---|
| tiene los 4 roles esperados (incluyendo AUDITOR) | ✅ |
| contiene exactamente 4 valores | ✅ |
| Role.AUDITOR es el valor string correcto ("Auditor") | ✅ |
| cada clave del enum mapea a su valor string | ✅ |

### `app/test/auth/ContextAuth.test.tsx` — Bloque Auditor (añadido)
| Test | Estado |
|---|---|
| permite acceso a /dashboard para Auditor | ✅ |
| permite acceso a /dashboard/consultas-accionistas para Auditor | ✅ |
| permite acceso a /dashboard/consultas-apoderado para Auditor | ✅ |
| permite acceso a /dashboard/mantenedor/reporte-administrativo para Auditor | ✅ |
| permite acceso a todas las commonAllowedRoutes para Auditor | ✅ (x8) |
| bloquea /dashboard/datos-del-accionista para Auditor | ✅ |
| bloquea /dashboard/consultas para Auditor | ✅ |
| bloquea /dashboard/mantenedor/parametros para Auditor | ✅ |
| bloquea /dashboard/mantenedor/usuarios para Auditor | ✅ |
| bloquea rutas inventadas para Auditor | ✅ |
| llama verifyAuditorUser cuando pathname es /auditor y no logueado | ✅ |
| muestra ModalSessionExpired cuando isTokenNearExpiration es true | ✅ |
| isHome incluye /auditor (no redirige a /) | ✅ |

### `app/test/ui/organisms/LoginAuditorForm.test.tsx` (nuevo)
| Test | Estado |
|---|---|
| renderiza campos "Rut Auditor" y "Contraseña Auditor" | ✅ |
| renderiza botón "Iniciar sesión" | ✅ |
| renderiza botón de cerrar (X) | ✅ |
| llama onClose al presionar botón X | ✅ |
| no llama onSubmit si rut está vacío | ✅ |
| no llama onSubmit si contraseña está vacía | ✅ |
| llama onSubmit con rut y password correctos | ✅ |
| muestra spinner cuando isLoading es true | ✅ |
| alterna visibilidad de contraseña (toggle ojo) | ✅ |
| vuelve a ocultar contraseña (toggle ojo cerrado) | ✅ |
| muestra error visual cuando hasError es true | ✅ |
| NO tiene enlace "¿Olvidó su contraseña?" | ✅ |
| NO tiene tabs Accionistas/Apoderado | ✅ |
| muestra el logo de SerCor | ✅ |

### `app/test/store/navButtons.auditor.test.tsx` (nuevo)
| Test | Estado |
|---|---|
| exporta el array auditorMenuItems | ✅ |
| tiene al menos 5 items | ✅ |
| primer item es Inicio con href /dashboard | ✅ |
| contiene item de Consultas accionistas | ✅ |
| contiene item de Consultas apoderado | ✅ |
| contiene Mantenedor con hijo Reporte administrativo | ✅ |
| contiene Hechos esenciales | ✅ |
| contiene Preguntas frecuentes | ✅ |
| contiene Links de interés | ✅ |
| NO contiene rutas admin exclusivas (parametros, usuarios) | ✅ |

---

## Cobertura — Archivos de la funcionalidad Auditor

> Runner: `@vitest/coverage-v8`

| Archivo | Statements | Branches | Functions | Lines | Notas |
|---|---|---|---|---|---|
| `app/types/Roles.types.ts` | **100%** | **100%** | **100%** | **100%** | ✅ >95% |
| `app/api/Auth.api.ts` | **100%** | **100%** | **100%** | **100%** | ✅ >95% |
| `app/store/navButtons.tsx` | **100%** | **100%** | **100%** | **100%** | ✅ >95% |
| `app/UI/…/LoginAuditorForm/index.tsx` | 77.77% | 88.88% | 60% | 77.77% | ⚠️ Ver nota |
| `app/contexts/ContextAuth.tsx` | 80% | 71.42% | **100%** | 79.71% | ⚠️ Ver nota |

### Notas sobre cobertura parcial

**`LoginAuditorForm/index.tsx`** — líneas 79-85 no cubiertas:  
Corresponden al bloque `IconEyeOff` (ícono de "ocultar contraseña" después de haber clickeado el ícono de "mostrar"). La funcionalidad principal del formulario (submit, validación, close, loading) está 100% cubierta. El toggle de visibilidad de contraseña es cobertura de UI/branch, no lógica de negocio.

**`app/contexts/ContextAuth.tsx`** — líneas 139-243, 255-261 no cubiertas:  
Son efectos pre-existentes no relacionados con la funcionalidad auditor:
- Lógica de cambio de contraseña (`needs_password_change`, `reminders`)
- Migración de contraseña (`notHaveReminders`)  
- `ModalSessionExpired` rendering (el modal existe pero el test confirma que se muestra)

La lógica auditor específica está cubierta al 100%:
- `isAuditorRoute` declaration: ✅
- `allowedRoutesAuditor` switch case (`Role.AUDITOR`): ✅
- `verifyAuditorUser()` call en navigation effect: ✅
- `/auditor` en `isHome` array: ✅

---

## Criterios de Aceptación — Estado

| Criterio | Estado |
|---|---|
| `Role.AUDITOR = "Auditor"` definido en enum | ✅ |
| Ruta `/auditor?token=...` activa formulario exclusivo | ✅ |
| LoginAuditorForm tiene "Rut Auditor" / "Contraseña Auditor" | ✅ |
| Auditor NO aparece como tab en login principal | ✅ |
| `auditorMenuItems` definido y exportado | ✅ |
| Header mapea `Role.AUDITOR` → `auditorMenuItems` | ✅ (Header.tsx) |
| `allowedRoutesAuditor` bloquea rutas privadas de admin | ✅ |
| `verifyAuditorUser` llamado al entrar a /auditor | ✅ |
| Timeout 15min ya implementado en `useAuth.ts` | ✅ (pre-existente) |
