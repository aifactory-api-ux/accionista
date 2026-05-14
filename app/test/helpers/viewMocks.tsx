import { vi } from "vitest";
import React from "react";
import { AuthContext, AuthContextProps } from "~/contexts/ContextAuth";
import { TCurrentUser } from "~/store/auth";

// Default mock for API hooks
export const createApiMock = (overrides = {}) => ({
  execute: vi.fn(),
  loading: false,
  success: false,
  error: false,
  data: null,
  errorData: null,
  isConsulted: false,
  reset: vi.fn(),
  ...overrides,
});

// Default accionista user
export const mockAccionistaUser: TCurrentUser = {
  token: "test-token",
  refreshToken: "refresh-token",
  expirationAt: 9999999999,
  issueAt: "2024-01-01",
  user: {
    fullName: "Juan Pérez González",
    email: "juan@example.com",
    rol: "Accionistas",
    rut: "12.345.678-9",
    rut_accionista: "12.345.678-9",
    principal: false,
    reminders: null,
    needs_password_change: false,
    is_corredor: false,
  },
};

// AuthContext wrapper for testing
export const createAuthWrapper = (userOverrides: Partial<TCurrentUser> = {}) => {
  const currentUser = {
    ...mockAccionistaUser,
    ...userOverrides,
    user: { ...mockAccionistaUser.user, ...userOverrides?.user },
  } as TCurrentUser;

  const contextValue: AuthContextProps = {
    currentUser,
    isLogged: true,
    logout: vi.fn(),
    signIn: vi.fn(),
    isLoading: false,
    fetchLoading: false,
    hasError: false,
    reset: vi.fn(),
    isAdmin: false,
    setIsOpenModalChangePassword: vi.fn(),
    isOpenModalChangePassword: false,
    authError: null,
  };

  const Wrapper = ({ children }: { children: React.ReactNode }) => (
    <AuthContext.Provider value={contextValue}>{children}</AuthContext.Provider>
  );

  return { Wrapper, contextValue };
};
