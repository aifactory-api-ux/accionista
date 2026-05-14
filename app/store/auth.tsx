import { create } from "zustand";

export type TUser = {
  fullName: string;
  email: string;
  rol: string;
  rut: string;
  rut_empoderado?: string;
  rut_accionista?: string;
  principal?: boolean;
  reminders?: number | null;
  needs_password_change?: boolean | null;
  is_corredor?: boolean | null;
};

export type TCurrentUser = {
  user: TUser;
  token: string;
  expirationAt: number;
  issueAt: string;
  refreshToken?: string;
};

export type TAuthStore = {
  isLogged: boolean;
  currentUser: TCurrentUser;
  onLogin: (currentUser: TCurrentUser) => void;
  onLogout: () => void;
  onRefreshToken: (currentUser: TCurrentUser) => void;
};

export const useAuthStore = create<TAuthStore>((set) => ({
  isLogged: false,
  currentUser: {
    refreshToken: "",
    token: "",
    expirationAt: 0,
    issueAt: "",
    user: {
      fullName: "",
      email: "",
      rol: "",
      rut: "",
      rut_empoderado: "",
      rut_accionista: "",
      principal: false,
      reminders: null,
      needs_password_change: null,
      is_corredor: null,
    },
  },
  onRefreshToken: (currentUser: TCurrentUser) => {
    set({
      currentUser: {
        refreshToken: currentUser.refreshToken,
        token: currentUser.token,
        expirationAt: currentUser.expirationAt,
        issueAt: currentUser.issueAt,
        user: currentUser.user,
      },
    });
  },
  onLogin: (currentUser: TCurrentUser) => {
    set({
      isLogged: true,
      currentUser: {
        refreshToken: currentUser.refreshToken,
        token: currentUser.token,
        expirationAt: currentUser.expirationAt,
        issueAt: currentUser.issueAt,
        user: currentUser.user,
      },
    });
  },
  onLogout: () => {
    set({
      isLogged: false,
      currentUser: {
        refreshToken: "",
        token: "",
        expirationAt: 0,
        issueAt: "",
        user: {
          fullName: "",
          email: "",
          rol: "",
          rut: "",
          rut_empoderado: "",
          rut_accionista: "",
          principal: false,
          reminders: 0,
          needs_password_change: false,
        },
      },
    });
  },
}));
