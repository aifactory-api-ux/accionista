import { describe, it, expect } from "vitest";
import { formatEmail } from "~/utils/format-email";

describe("formatEmail", () => {
  it("retorna el email sin cambios si no tiene +", () => {
    expect(formatEmail("user@example.com")).toBe("user@example.com");
  });

  it("elimina el alias + del email", () => {
    expect(formatEmail("user+alias@example.com")).toBe("user@example.com");
  });

  it("maneja múltiples + (solo remueve el primero)", () => {
    expect(formatEmail("user+alias+extra@example.com")).toBe(
      "user@example.com",
    );
  });

  it("retorna el valor original si es vacío", () => {
    expect(formatEmail("")).toBe("");
  });

  it("retorna el valor original si no es string", () => {
    // @ts-expect-error testing invalid input
    expect(formatEmail(null)).toBe(null);
    // @ts-expect-error testing invalid input
    expect(formatEmail(undefined)).toBe(undefined);
  });
});
