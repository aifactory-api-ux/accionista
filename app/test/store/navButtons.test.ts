import { describe, it, expect } from "vitest";
import {
  adminMenuItems,
  brokerMenuItems,
  investorsMenuItems,
  auditorMenuItems,
} from "~/store/navButtons";

describe("navButtons - Auditor Menu", () => {
  describe("auditorMenuItems", () => {
    it("debería tener 4 elementos principales", () => {
      expect(auditorMenuItems).toHaveLength(4);
    });

    it("debería tener Inicio como primer elemento", () => {
      expect(auditorMenuItems[0].label).toBe("Inicio");
      expect(auditorMenuItems[0].href).toBe("/dashboard");
    });

    it("debería tener Consultas Accionistas", () => {
      expect(auditorMenuItems[1].label).toBe("Consultas Accionistas");
      expect(auditorMenuItems[1].href).toBe("/dashboard/consultas-accionistas");
    });

    it("debería tener Consultas Apoderado", () => {
      expect(auditorMenuItems[2].label).toBe("Consultas Apoderado");
      expect(auditorMenuItems[2].href).toBe("/dashboard/consultas-apoderado");
    });

    it("debería tener Mantenedor como último elemento principal", () => {
      const mantenedor = auditorMenuItems[3];
      expect(mantenedor.label).toBe("Mantenedor");
      expect(mantenedor.href).toBe("/dashboard/mantenedor");
    });

    it("Mantenedor debería tener defaultCollapsed en false (expandido por defecto)", () => {
      expect(auditorMenuItems[3].defaultCollapsed).toBe(false);
    });

    it("Mantenedor debería tener un hijo: Reporte administrativo", () => {
      const mantenedor = auditorMenuItems[3];
      expect(mantenedor.child).toBeDefined();
      expect(mantenedor.child).toHaveLength(1);
      expect(mantenedor.child[0].label).toBe("Reporte administrativo");
      expect(mantenedor.child[0].href).toBe(
        "/dashboard/mantenedor/reporte-administrativo",
      );
    });

    it("todos los elementos principales deberían tener iconos", () => {
      auditorMenuItems.forEach((item) => {
        expect(item.icon).toBeDefined();
      });
    });

    it("Consultas Accionistas y Consultas Apoderado deberían tener el mismo icono", () => {
      expect(auditorMenuItems[1].icon).toEqual(auditorMenuItems[2].icon);
    });

    it("el icono de Mantenedor debería ser diferente al de Consultas", () => {
      expect(auditorMenuItems[1].icon).not.toEqual(auditorMenuItems[3].icon);
    });

    it("Mantenedor debería tener defaultCollapsed en false para que esté expandido", () => {
      const mantenedorItem = auditorMenuItems.find((i) => i.label === "Mantenedor");
      expect(mantenedorItem?.defaultCollapsed).toBe(false);
    });

    it("los hrefs deberían ser rutas válidas de dashboard", () => {
      auditorMenuItems.forEach((item) => {
        expect(item.href).toMatch(/^\/dashboard/);
      });
      if (auditorMenuItems[3].child) {
        auditorMenuItems[3].child.forEach((child) => {
          expect(child.href).toMatch(/^\/dashboard/);
        });
      }
    });
  });

  describe("comparación con otros roles", () => {
    it("auditorMenuItems debería tener menos opciones que adminMenuItems", () => {
      expect(auditorMenuItems.length).toBeLessThan(adminMenuItems.length);
    });

    it("auditorMenuItems debería ser diferente a brokerMenuItems", () => {
      expect(auditorMenuItems).not.toEqual(brokerMenuItems);
    });

    it("auditorMenuItems debería ser diferente a investorsMenuItems", () => {
      expect(auditorMenuItems).not.toEqual(investorsMenuItems);
    });
  });
});