import { describe, it, expect, vi, afterEach, beforeEach } from "vitest";
import { renderHook, waitFor } from "@testing-library/react";
import { useAuditorProfile } from "~/src/hooks/useAuditorProfile";
import * as auditorApi from "~/src/api/auditorApi";

vi.mock("~/src/api/auditorApi", () => ({
  useGetAuditorProfile: vi.fn(() => ({
    execute: vi.fn(),
    loading: false,
    data: null,
    error: null,
  })),
}));

describe("useAuditorProfile", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("returns auditor profile data on successful fetch", async () => {
    const mockProfile = {
      id: 1,
      full_name: "Ana Martínez",
      email: "ana.martinez@empresa.com",
      avatar_url: "https://cdn.example.com/avatars/ana.png",
      roles: ["auditor"],
    };

    const executeMock = vi.fn(({ onSuccess }) => {
      onSuccess({ data: mockProfile });
    });

    (auditorApi.useGetAuditorProfile as any).mockReturnValue({
      execute: executeMock,
      loading: false,
      data: mockProfile,
      error: null,
    });

    const { result } = renderHook(() => useAuditorProfile());

    await waitFor(() => {
      expect(result.current.profile).toEqual(mockProfile);
      expect(result.current.loading).toBe(false);
      expect(result.current.error).toBe(null);
    });
  });

  it("sets loading=true while fetching profile", async () => {
    let resolveFn: any;
    const executeMock = vi.fn(({ onSuccess, onFinal }) => {
      resolveFn = () => {
        onFinal?.();
      };
    });

    (auditorApi.useGetAuditorProfile as any).mockReturnValue({
      execute: executeMock,
      loading: true,
      data: null,
      error: null,
    });

    const { result } = renderHook(() => useAuditorProfile());

    expect(result.current.loading).toBe(true);
  });

  it("exposes error and profile=null on 500 error", async () => {
    const executeMock = vi.fn(({ onError }) => {
      onError({ message: "Internal Server Error" });
    });

    (auditorApi.useGetAuditorProfile as any).mockReturnValue({
      execute: executeMock,
      loading: false,
      data: null,
      error: { message: "Internal Server Error" },
    });

    const { result } = renderHook(() => useAuditorProfile());

    await waitFor(() => {
      expect(result.current.profile).toBe(null);
      expect(result.current.error).toBe("Internal Server Error");
      expect(result.current.loading).toBe(false);
    });
  });

  it("exposes error and profile=null on network failure", async () => {
    const executeMock = vi.fn(({ onError }) => {
      onError(new Error("Network Error"));
    });

    (auditorApi.useGetAuditorProfile as any).mockReturnValue({
      execute: executeMock,
      loading: false,
      data: null,
      error: new Error("Network Error"),
    });

    const { result } = renderHook(() => useAuditorProfile());

    await waitFor(() => {
      expect(result.current.profile).toBe(null);
      expect(result.current.error).toBe("Network Error");
      expect(result.current.loading).toBe(false);
    });
  });

  it("refresh function re-fetches and updates profile data", async () => {
    const initialProfile = {
      id: 1,
      full_name: "Ana Martínez",
      email: "ana.martinez@empresa.com",
      avatar_url: "https://cdn.example.com/avatars/ana.png",
      roles: ["auditor"],
    };

    const updatedProfile = {
      id: 1,
      full_name: "Ana M.",
      email: "ana.martinez@empresa.com",
      avatar_url: null,
      roles: ["auditor"],
    };

    let callCount = 0;
    const executeMock = vi.fn(({ onSuccess }) => {
      callCount++;
      if (callCount === 1) {
        onSuccess({ data: initialProfile });
      } else {
        onSuccess({ data: updatedProfile });
      }
    });

    (auditorApi.useGetAuditorProfile as any).mockReturnValue({
      execute: executeMock,
      loading: false,
      data: initialProfile,
      error: null,
    });

    const { result } = renderHook(() => useAuditorProfile());

    await waitFor(() => {
      expect(result.current.profile).toEqual(initialProfile);
    });

    await result.current.refreshProfile();

    await waitFor(() => {
      expect(result.current.profile).toEqual(updatedProfile);
      expect(result.current.loading).toBe(false);
      expect(result.current.error).toBe(null);
    });
  });

  it("handles missing optional avatar_url field", async () => {
    const mockProfile = {
      id: 2,
      full_name: "Carlos Ruiz",
      email: "carlos.ruiz@empresa.com",
      roles: ["auditor"],
    };

    const executeMock = vi.fn(({ onSuccess }) => {
      onSuccess({ data: mockProfile });
    });

    (auditorApi.useGetAuditorProfile as any).mockReturnValue({
      execute: executeMock,
      loading: false,
      data: mockProfile,
      error: null,
    });

    const { result } = renderHook(() => useAuditorProfile());

    await waitFor(() => {
      expect(result.current.profile).toEqual({ ...mockProfile, avatar_url: null });
      expect(result.current.loading).toBe(false);
      expect(result.current.error).toBe(null);
    });
  });

  it("handles empty roles array", async () => {
    const mockProfile = {
      id: 3,
      full_name: "Lucía Gómez",
      email: "lucia.gomez@empresa.com",
      avatar_url: null,
      roles: [],
    };

    const executeMock = vi.fn(({ onSuccess }) => {
      onSuccess({ data: mockProfile });
    });

    (auditorApi.useGetAuditorProfile as any).mockReturnValue({
      execute: executeMock,
      loading: false,
      data: mockProfile,
      error: null,
    });

    const { result } = renderHook(() => useAuditorProfile());

    await waitFor(() => {
      expect(result.current.profile).toEqual(mockProfile);
      expect(result.current.profile?.roles).toEqual([]);
      expect(result.current.loading).toBe(false);
      expect(result.current.error).toBe(null);
    });
  });

  it("does not fetch again if already loading", async () => {
    const executeMock = vi.fn();

    (auditorApi.useGetAuditorProfile as any).mockReturnValue({
      execute: executeMock,
      loading: true,
      data: null,
      error: null,
    });

    const { result } = renderHook(() => useAuditorProfile());

    result.current.refreshProfile();

    expect(executeMock).toHaveBeenCalledTimes(0);
  });

  it("handles malformed API response with missing required fields", async () => {
    const malformedProfile = {
      full_name: "Ana Martínez",
      avatar_url: "https://cdn.example.com/avatars/ana.png",
      roles: ["auditor"],
    };

    const executeMock = vi.fn(({ onSuccess }) => {
      onSuccess({ data: malformedProfile });
    });

    (auditorApi.useGetAuditorProfile as any).mockReturnValue({
      execute: executeMock,
      loading: false,
      data: malformedProfile,
      error: null,
    });

    const { result } = renderHook(() => useAuditorProfile());

    await waitFor(() => {
      expect(result.current.profile).toBe(null);
      expect(result.current.error).toBe("Invalid API response: missing required fields");
      expect(result.current.loading).toBe(false);
    });
  });
});