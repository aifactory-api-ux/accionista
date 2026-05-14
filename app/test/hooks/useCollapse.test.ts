import { describe, it, expect } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useCollapse } from "~/hooks/useCollapse";

describe("useCollapse", () => {
  it("inicia colapsado en false por defecto", () => {
    const { result } = renderHook(() => useCollapse());
    expect(result.current.collapsed).toBe(false);
  });

  it("acepta estado inicial personalizado", () => {
    const { result } = renderHook(() => useCollapse(true));
    expect(result.current.collapsed).toBe(true);
  });

  it("toggle cambia el estado", () => {
    const { result } = renderHook(() => useCollapse());

    act(() => result.current.toggle());
    expect(result.current.collapsed).toBe(true);

    act(() => result.current.toggle());
    expect(result.current.collapsed).toBe(false);
  });

  it("provee un containerRef", () => {
    const { result } = renderHook(() => useCollapse());
    expect(result.current.containerRef).toBeDefined();
    expect(result.current.containerRef.current).toBeNull();
  });
});
