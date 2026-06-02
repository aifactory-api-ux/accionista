import { describe, it, expect } from "vitest";
import { auditorMenuItems } from "~/store/navButtons";

describe("auditorMenuItems", () => {
  it("exporta el array auditorMenuItems", () => {
    expect(auditorMenuItems).toBeDefined();
    expect(Array.isArray(auditorMenuItems)).toBe(true);
  });

  it("tiene al menos 5 items", () => {
    expect(auditorMenuItems.length).toBeGreaterThanOrEqual(5);
  });

  it("primer item es Inicio con href /dashboard", () => {
    const inicio = auditorMenuItems[0];
    expect(inicio.label).toBe("Inicio");
    expect(inicio.href).toBe("/dashboard");
  });

  it("contiene item de Consultas accionistas", () => {
    const item = auditorMenuItems.find((i) => i.label === "Consultas accionistas");
    expect(item).toBeDefined();
    expect(item?.href).toBe("/dashboard/consultas-accionistas");
  });

  it("contiene item de Consultas apoderado", () => {
    const item = auditorMenuItems.find((i) => i.label === "Consultas apoderado");
    expect(item).toBeDefined();
    expect(item?.href).toBe("/dashboard/consultas-apoderado");
  });

  it("contiene Mantenedor con hijo Reporte administrativo", () => {
    const mantenedor = auditorMenuItems.find((i) => i.label === "Mantenedor");
    expect(mantenedor).toBeDefined();
    expect(mantenedor?.child).toBeDefined();
    const reporte = (mantenedor as any).child?.find(
      (c: any) => c.label === "Reporte administrativo",
    );
    expect(reporte).toBeDefined();
    expect(reporte.href).toBe("/dashboard/mantenedor/reporte-administrativo");
  });

  it("contiene Hechos esenciales", () => {
    const item = auditorMenuItems.find((i) => i.label === "Hechos esenciales");
    expect(item).toBeDefined();
    expect(item?.href).toBe("/dashboard/hechos-esenciales");
  });

  it("contiene Preguntas frecuentes", () => {
    const item = auditorMenuItems.find((i) => i.label === "Preguntas frecuentes");
    expect(item).toBeDefined();
  });

  it("contiene Links de interés", () => {
    const item = auditorMenuItems.find((i) => i.label === "Links de interés");
    expect(item).toBeDefined();
  });

  it("NO contiene rutas de admin exclusivas (parametros, usuarios)", () => {
    const labels = auditorMenuItems.flatMap((i) => [
      i.label,
      ...((i as any).child?.map((c: any) => c.label) ?? []),
    ]);
    expect(labels).not.toContain("Parámetros");
    expect(labels).not.toContain("Usuarios");
  });
});
