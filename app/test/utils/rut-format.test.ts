import { describe, it, expect } from "vitest";
import { onChangeRutFormat } from "~/utils/rut-format";

describe("onChangeRutFormat", () => {
  it("retorna vacío si el valor es vacío", () => {
    expect(onChangeRutFormat("")).toBe("");
  });

  it("retorna el valor si tiene solo 1 carácter", () => {
    expect(onChangeRutFormat("1")).toBe("1");
  });

  it("formatea un RUT corto con puntos y guión", () => {
    expect(onChangeRutFormat("123456789")).toBe("12.345.678-9");
  });

  it("formatea un RUT con dígito verificador K", () => {
    expect(onChangeRutFormat("12345678k")).toBe("12.345.678-K");
  });

  it("elimina caracteres no válidos", () => {
    expect(onChangeRutFormat("12.345.678-9")).toBe("12.345.678-9");
    expect(onChangeRutFormat("abc12345def6")).toBe("12.345-6");
  });

  it("trunca al maxLength", () => {
    expect(onChangeRutFormat("1234567890123", 10)).toBe("123.456.789-0");
  });

  it("formatea sin puntos cuando withoutPoint es true", () => {
    expect(onChangeRutFormat("123456789", 12, true)).toBe("12345678-9");
  });

  it("formatea sin dígito verificador cuando disabledDv es true", () => {
    expect(onChangeRutFormat("12345678", 12, false, true)).toBe("12.345.678");
  });

  it("formatea sin puntos y sin DV", () => {
    expect(onChangeRutFormat("12345678", 12, true, true)).toBe("12345678");
  });

  it("maneja un RUT de empresa (ej: 99014378-4)", () => {
    expect(onChangeRutFormat("990143784")).toBe("99.014.378-4");
  });
});
