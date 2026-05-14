import { describe, it, expect, beforeEach } from "vitest";
import { useAuthStore, TCurrentUser } from "~/store/auth";

const mockUser: TCurrentUser = {
  token: "test-token-123",
  refreshToken: "refresh-token-456",
  expirationAt: 1700000000,
  issueAt: "2024-01-01T00:00:00Z",
  user: {
    fullName: "Juan Pérez",
    email: "juan@example.com",
    rol: "Accionistas",
    rut: "12.345.678-9",
    rut_accionista: "12.345.678-9",
    principal: true,
    reminders: 3,
    needs_password_change: false,
    is_corredor: false,
  },
};

describe("useAuthStore", () => {
  beforeEach(() => {
    // Reset store to initial state
    useAuthStore.getState().onLogout();
  });

  it("tiene estado inicial correcto", () => {
    const state = useAuthStore.getState();
    expect(state.isLogged).toBe(false);
    expect(state.currentUser.token).toBe("");
    expect(state.currentUser.user.fullName).toBe("");
  });

  it("onLogin establece el usuario y isLogged", () => {
    useAuthStore.getState().onLogin(mockUser);

    const state = useAuthStore.getState();
    expect(state.isLogged).toBe(true);
    expect(state.currentUser.token).toBe("test-token-123");
    expect(state.currentUser.user.fullName).toBe("Juan Pérez");
    expect(state.currentUser.user.rol).toBe("Accionistas");
    expect(state.currentUser.expirationAt).toBe(1700000000);
  });

  it("onLogout limpia el estado", () => {
    useAuthStore.getState().onLogin(mockUser);
    useAuthStore.getState().onLogout();

    const state = useAuthStore.getState();
    expect(state.isLogged).toBe(false);
    expect(state.currentUser.token).toBe("");
    expect(state.currentUser.user.fullName).toBe("");
  });

  it("onRefreshToken actualiza tokens sin cambiar el usuario", () => {
    useAuthStore.getState().onLogin(mockUser);

    const refreshedUser: TCurrentUser = {
      ...mockUser,
      token: "new-token-789",
      refreshToken: "new-refresh-000",
      expirationAt: 1800000000,
    };

    useAuthStore.getState().onRefreshToken(refreshedUser);

    const state = useAuthStore.getState();
    expect(state.currentUser.token).toBe("new-token-789");
    expect(state.currentUser.refreshToken).toBe("new-refresh-000");
    expect(state.currentUser.expirationAt).toBe(1800000000);
    expect(state.currentUser.user.fullName).toBe("Juan Pérez");
  });
});
