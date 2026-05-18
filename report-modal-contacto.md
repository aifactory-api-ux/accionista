# 📊 Reporte de Testing - Modal Contacto
## Proyecto: accionika (Frontend React)
## Fecha: 15 de Mayo 2026
## Funcionalidad: HU - Modal de Contacto para Perfil Auditor

---

### 1. Resumen Ejecutivo

| Métrica | Valor |
|---------|-------|
| Test Suites | 1 |
| Tests Totales | 10 |
| Tests Passing | 10 (100%) |
| Tiempo de Ejecución | 2.32s |
| Cobertura Statements | 100% |
| Cobertura Branches | 75% |
| Cobertura Functions | 100% |
| Cobertura Lines | 100% |

---

### 2. Descripción de la Funcionalidad

**Historia de Usuario:** Modal de Contacto para Perfil Auditor

- **Como:** Perfil Auditor
- **Quiero:** Visualizar la información de contacto en un popup
- **Para:** Tener el detalle de los canales de atención del portal de accionistas

---

### 3. Componentes Modificados

| Archivo | Tipo | Descripción |
|---------|------|-------------|
| `app/types/Roles.types.ts` | Modified | Añadido rol AUDITOR |
| `app/UI/organisms/Header/Header.tsx` | Modified | Incluido AUDITOR en menuItems |
| `app/UI/organisms/ModalContact/ModalContact.tsx` | Modified | Añadido tel: a teléfonos |
| `app/test/ui/organisms/ModalContact.test.tsx` | New | Suite de tests unitarios |

---

### 4. Tests Unitarios Creados

| # | Test | Descripción | Estado |
|---|------|-------------|--------|
| 1 | renderiza el modal cuando isOpen es true | Verifica renderizado con isOpen=true | ✅ |
| 2 | verifica que el modal cambia clases según isOpen | Verifica cambio de estado open/close | ✅ |
| 3 | renderiza la dirección correcta | Verifica dirección Av. El Golf 140 | ✅ |
| 4 | renderiza la sección de horarios | Verifica horarios de atención | ✅ |
| 5 | renderiza todos los teléfonos | Verifica 5 números de teléfono | ✅ |
| 6 | teléfonos tienen link tel: | Verifica href tel: en links | ✅ |
| 7 | renderiza el email con mailto | Verifica mailto:acciones@sercor.cl | ✅ |
| 8 | contiene botón de cierre | Verifica presencia de botón | ✅ |
| 9 | llama onClose al hacer click en botón de cierre | Verifica callback onClose | ✅ |
| 10 | llama onClose al hacer click en el overlay | Verifica cierre por click fuera | ✅ |

---

### 5. Cobertura por Archivo

| Archivo | Stmts | Branch | Funcs | Lines |
|---------|-------|--------|-------|-------|
| ModalContact.tsx | **100%** | 75% | **100%** | **100%** |
| Button.tsx (helper) | 76.19% | 59.25% | 100% | 76.19% |

**Línea sin cover (30):** `if (ev.target === ev.currentTarget) onClose();`
- Branch: cuando `ev.target !== ev.currentTarget` (click dentro del modal)

---

### 6. Cambios en Datos

**Enum Role antes:**
```typescript
export enum Role {
  ADMINISTRADOR = "Administrator",
  CORREDOR = "Corredor",
  ACCIONISTA = "Accionistas",
}
```

**Enum Role después:**
```typescript
export enum Role {
  ADMINISTRADOR = "Administrator",
  CORREDOR = "Corredor",
  ACCIONISTA = "Accionistas",
  AUDITOR = "Auditor",  // NUEVO
}
```

---

### 7. Cambios en ModalContact

**Teléfonos antes (sin clickeable):**
```tsx
<b>Atención general:</b> (+56) 2 2364 6786/82/83/84
```

**Teléfonos después (con tel:):**
```tsx
<b>Atención general:</b> <a href="tel:+56223646786">(+56) 2 2364 6786/82/83/84</a>
```

**Lista de teléfonos con tel:**
| Tipo | Número | href |
|------|--------|------|
| Atención general | (+56) 2 2364 6786/82/83/84 | tel:+56223646786 |
| Atención traspasos | (+56) 2 2364 6762/72 | tel:+56223646762 |
| Atención dividendos | (+56) 2 2364 6785 | tel:+56223646785 |
| Atención legales | (+56) 2 2364 6779/94 | tel:+56223646779 |
| Supervisión | (+56) 2 2364 6787 | tel:+56223646787 |

---

### 8. Configuración de Tests

**Framework:** Vitest 4.1.0
**Coverage Provider:** v8 4.1.6
**Mock de API:** `useGetContactInformation` mockeado con datos de horarios

```typescript
vi.mock("~/store/dashboard.api", () => ({
  useGetContactInformation: () => ({
    execute: vi.fn(),
    data: {
      data: [
        { valor: "<p>Lunes a Viernes 9:00 a 17:00</p>" },
        { valor: "<p>Lunes a Viernes 9:00 a 14:00</p>" },
      ],
    },
    loading: false,
    error: false,
  }),
}));
```

---

### 9. Criterios de Aceptación Cumplidos

| Criterio | Estado |
|----------|--------|
| El botón "Contacto" en el header es visible tras el login del Auditor | ✅ Rol añadido |
| El popup se despliega correctamente sin recargar la página | ✅ Modal existente |
| El texto coincide exactamente con la minuta (Dirección, Horarios, Teléfonos, Email) | ✅ Verificado |
| Los números tienen atributo `tel:` para llamadas | ✅ Implementado |
| El correo tiene atributo `mailto:` | ✅ Implementado |
| La "X" cierra el modal | ✅ Testeado |

---

### 10. Estado General

| Indicador | Estado |
|-----------|--------|
| Tests Passing | ✅ 10/10 (100%) |
| Cobertura Statements | ✅ 100% |
| Cobertura Lines | ✅ 100% |
| Cobertura Functions | ✅ 100% |
| Cobertura Branches | ⚠️ 75% (línea 30 sin cover) |
| Criterios de Aceptación | ✅ 6/6 |

---

### 11. Archivos del Reporte

| Archivo | Ubicación |
|---------|-----------|
| Reporte | `C:\Users\falon\Downloads\sercor\report-modal-contacto.md` |
| Tests | `C:\Users\falon\Downloads\sercor\accionista\app\test\ui\organisms\ModalContact.test.tsx` |
| Componente | `C:\Users\falon\Downloads\sercor\accionista\app\UI\organisms\ModalContact\ModalContact.tsx` |