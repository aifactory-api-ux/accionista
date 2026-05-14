import { describe, it, expect } from "vitest";
import { Role } from "~/types/Roles.types";

describe("Role enum", () => {
  it("tiene los 3 roles esperados", () => {
    expect(Role.ADMINISTRADOR).toBe("Administrator");
    expect(Role.CORREDOR).toBe("Corredor");
    expect(Role.ACCIONISTA).toBe("Accionistas");
  });

  it("no tiene roles adicionales inesperados", () => {
    const roleValues = Object.values(Role);
    expect(roleValues).toHaveLength(3);
    expect(roleValues).toContain("Administrator");
    expect(roleValues).toContain("Corredor");
    expect(roleValues).toContain("Accionistas");
  });
});
