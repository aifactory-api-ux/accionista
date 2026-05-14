import { describe, it, expect, vi, beforeEach } from "vitest";
import { axiosClient } from "~/utils/axiosClient";

// Mock axiosClient
vi.mock("~/utils/axiosClient", () => ({
  axiosClient: vi.fn(),
}));

// Mock localStorage
const localStorageMock = (() => {
  let store: Record<string, string> = {};
  return {
    getItem: vi.fn((key: string) => store[key] ?? null),
    setItem: vi.fn((key: string, value: string) => {
      store[key] = value;
    }),
    removeItem: vi.fn((key: string) => {
      delete store[key];
    }),
    clear: vi.fn(() => {
      store = {};
    }),
  };
})();

Object.defineProperty(globalThis, "localStorage", { value: localStorageMock });

// Need to import after mocks are set up
const { default: request } = await import("~/api/_request");

describe("request factory", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorageMock.clear();
  });

  it("crea un store con estado inicial correcto", () => {
    const useStore = request({ method: "GET", url: "/test" });
    const state = useStore.getState();

    expect(state.loading).toBe(false);
    expect(state.success).toBe(false);
    expect(state.error).toBe(false);
    expect(state.data).toBeNull();
    expect(state.errorData).toBeNull();
    expect(state.isConsulted).toBe(false);
  });

  it("setea loading en true al ejecutar", () => {
    (axiosClient as unknown as ReturnType<typeof vi.fn>).mockReturnValue(
      new Promise(() => {}), // never resolves
    );

    const useStore = request({ method: "GET", url: "/test" });
    useStore.getState().execute({ force: true });

    expect(useStore.getState().loading).toBe(true);
  });

  it("setea data y success en true tras respuesta exitosa", async () => {
    const mockData = { id: 1, name: "test" };
    (axiosClient as unknown as ReturnType<typeof vi.fn>).mockResolvedValue({
      data: mockData,
    });

    const useStore = request({ method: "GET", url: "/test" });
    useStore.getState().execute({ force: true });

    // Wait for async resolution
    await vi.waitFor(() => {
      expect(useStore.getState().success).toBe(true);
    });

    expect(useStore.getState().data).toEqual(mockData);
    expect(useStore.getState().error).toBe(false);
    expect(useStore.getState().isConsulted).toBe(true);
  });

  it("setea error en true tras respuesta fallida", async () => {
    const mockError = { response: { status: 500 }, message: "Server error" };
    (axiosClient as unknown as ReturnType<typeof vi.fn>).mockRejectedValue(
      mockError,
    );

    const useStore = request({ method: "POST", url: "/test" });
    useStore.getState().execute({});

    await vi.waitFor(() => {
      expect(useStore.getState().error).toBe(true);
    });

    expect(useStore.getState().success).toBe(false);
    expect(useStore.getState().isConsulted).toBe(true);
  });

  it("envía Authorization header cuando hay token", async () => {
    localStorageMock.setItem("token", "my-jwt-token");
    (axiosClient as unknown as ReturnType<typeof vi.fn>).mockResolvedValue({
      data: {},
    });

    const useStore = request({ method: "GET", url: "/api/data" });
    useStore.getState().execute({ force: true });

    expect(axiosClient).toHaveBeenCalledWith(
      expect.objectContaining({
        headers: expect.objectContaining({
          Authorization: "Bearer my-jwt-token",
        }),
      }),
    );
  });

  it("ejecuta callback onSuccess del parámetro", async () => {
    const onSuccess = vi.fn();
    (axiosClient as unknown as ReturnType<typeof vi.fn>).mockResolvedValue({
      data: { ok: true },
    });

    const useStore = request({ method: "GET", url: "/test" });
    useStore.getState().execute({ force: true, onSuccess });

    await vi.waitFor(() => {
      expect(onSuccess).toHaveBeenCalled();
    });
  });

  it("ejecuta callback onError del parámetro", async () => {
    const onError = vi.fn();
    (axiosClient as unknown as ReturnType<typeof vi.fn>).mockRejectedValue({
      response: { status: 400 },
      message: "Bad request",
    });

    const useStore = request({ method: "POST", url: "/test" });
    useStore.getState().execute({ onError });

    await vi.waitFor(() => {
      expect(onError).toHaveBeenCalled();
    });
  });

  it("ejecuta callback onFinal siempre", async () => {
    const onFinal = vi.fn();
    (axiosClient as unknown as ReturnType<typeof vi.fn>).mockResolvedValue({
      data: {},
    });

    const useStore = request({ method: "GET", url: "/test" });
    useStore.getState().execute({ force: true, onFinal });

    await vi.waitFor(() => {
      expect(onFinal).toHaveBeenCalled();
    });
  });

  it("reset vuelve al estado inicial", async () => {
    (axiosClient as unknown as ReturnType<typeof vi.fn>).mockResolvedValue({
      data: { test: true },
    });

    const useStore = request({ method: "GET", url: "/test" });
    useStore.getState().execute({ force: true });

    await vi.waitFor(() => {
      expect(useStore.getState().success).toBe(true);
    });

    useStore.getState().reset();

    expect(useStore.getState().loading).toBe(false);
    expect(useStore.getState().success).toBe(false);
    expect(useStore.getState().data).toBeNull();
  });

  it("actualiza lastActivity en localStorage al ejecutar", async () => {
    (axiosClient as unknown as ReturnType<typeof vi.fn>).mockResolvedValue({
      data: {},
    });

    const useStore = request({ method: "GET", url: "/test" });
    useStore.getState().execute({ force: true });

    expect(localStorageMock.setItem).toHaveBeenCalledWith(
      "lastActivity",
      expect.any(String),
    );
  });

  it("no actualiza lastActivity cuando silent es true", async () => {
    (axiosClient as unknown as ReturnType<typeof vi.fn>).mockResolvedValue({
      data: {},
    });

    localStorageMock.setItem.mockClear();

    const useStore = request({ method: "GET", url: "/test" });
    useStore.getState().execute({ force: true, silent: true });

    expect(localStorageMock.setItem).not.toHaveBeenCalledWith(
      "lastActivity",
      expect.any(String),
    );
  });

  it("agrega id a la URL cuando se proporciona", async () => {
    (axiosClient as unknown as ReturnType<typeof vi.fn>).mockResolvedValue({
      data: {},
    });

    const useStore = request({ method: "GET", url: "/api/users/" });
    useStore.getState().execute({ force: true, id: "123" });

    expect(axiosClient).toHaveBeenCalledWith(
      expect.objectContaining({
        url: "/api/users/123",
      }),
    );
  });
});
