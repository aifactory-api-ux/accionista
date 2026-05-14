import { describe, it, expect } from "vitest";
import { passwordLength } from "~/utils/passwordLength";

describe("passwordLength", () => {
  it('retorna 8 caracteres para nivel "media"', () => {
    const result = passwordLength("media");
    expect(result.minLength).toBe(8);
    expect(result.message).toBe("Debe tener al menos 8 caracteres");
  });

  it('retorna 12 caracteres para nivel "alta"', () => {
    const result = passwordLength("alta");
    expect(result.minLength).toBe(12);
    expect(result.message).toBe("Debe tener al menos 12 caracteres");
  });

  it('retorna 16 caracteres para nivel "maximo"', () => {
    const result = passwordLength("maximo");
    expect(result.minLength).toBe(16);
    expect(result.message).toBe("Debe tener al menos 16 caracteres");
  });

  it("retorna mensaje de error para nivel no válido", () => {
    const result = passwordLength("desconocido");
    expect(result.minLength).toBe(9);
    expect(result.message).toBe("Nivel de seguridad no válido");
  });

  it("retorna fallback para string vacío", () => {
    const result = passwordLength("");
    expect(result.minLength).toBe(9);
  });
});
