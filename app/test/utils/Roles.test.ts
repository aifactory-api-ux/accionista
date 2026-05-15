import { describe, it, expect } from "vitest";
import { Role } from "~/types/Roles.types";

describe("Role enum", () => {
  it("tiene los 4 roles esperados", () => {
    expect(Role.ADMINISTRADOR).toBe("Administrator");
    expect(Role.CORREDOR).toBe("Corredor");
    expect(Role.ACCIONISTA).toBe("Accionistas");
    expect(Role.AUDITOR).toBe("Auditor");
  });

  it("no tiene roles adicionales inesperados", () => {
    const roleValues = Object.values(Role);
    expect(roleValues).toHaveLength(4);
    expect(roleValues).toContain("Administrator");
    expect(roleValues).toContain("Corredor");
    expect(roleValues).toContain("Accionistas");
    expect(roleValues).toContain("Auditor");
  });
});
