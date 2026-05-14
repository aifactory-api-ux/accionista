import { describe, it, expect } from "vitest";
import { numberFormat } from "~/utils/number-format";

describe("numberFormat", () => {
  it("formatea un número con decimales por defecto", () => {
    expect(numberFormat(1234567)).toBe("1.234.567,00");
  });

  it("formatea un string numérico con decimales", () => {
    expect(numberFormat("1234567.89")).toBe("123.456.789,00");
  });

  it("formatea sin decimales cuando decimals es false", () => {
    expect(numberFormat(1234567, false)).toBe("1.234.567");
  });

  it("formatea cero correctamente", () => {
    expect(numberFormat(0)).toBe("0,00");
    expect(numberFormat(0, false)).toBe("0");
  });

  it("formatea números negativos", () => {
    expect(numberFormat(-1234.56)).toBe("-1.234,56");
  });

  it("formatea números pequeños", () => {
    expect(numberFormat(5)).toBe("5,00");
    expect(numberFormat(5, false)).toBe("5");
  });
});
