"use client";

import { useNavigate, useParams, useSearchParams } from "@remix-run/react";
import dayjs from "dayjs";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  useAdminAuthenticate,
  useAuditorAuthenticate,
  useAuthenticate,
  useRefreshToken,
  useVerifyAdminSecret,
  useVerifyAuditorToken,
} from "~/api";
import { TCurrentUser, useAuthStore } from "~/store/auth";

export const useAuth = () => {
  const { onLogin, currentUser, isLogged, onLogout, onRefreshToken } =
    useAuthStore();
  const [isLoading, setIsLoading] = useState(true);
  const [isTokenNearExpiration, setIsTokenNearExpiration] = useState(false);
  const { execute, loading, error, errorData, data, reset } = useAuthenticate();
  const adminAuthenticate = useAdminAuthenticate();
  const auditorAuthenticate = useAuditorAuthenticate();
  const verifyAdminSecret = useVerifyAdminSecret();
  const verifyAuditorTokenApi = useVerifyAuditorToken();
  const refreshTokenApi = useRefreshToken();
  const intervaloRef = useRef<ReturnType<typeof setInterval> | undefined>(
    undefined,
  );
  const navigate = useNavigate();
  const [isAdmin, setIsAdmin] = useState(false);
  const [isAuditor, setIsAuditor] = useState(false);
  const params = useSearchParams();
  const adminId = params[0].get("id") ?? null;
  const auditorToken = params[0].get("token") ?? null;

  const signIn = (payload: {
    rut: string;
    type?: string;
    rut2?: string;
    password: string;
  }) => {
    if (isAdmin) {
      adminAuthenticate.execute({
        data: {
          rut: payload.rut,
          password: payload.password,
          loginId: adminId?.replaceAll(" ", "+"),
        },
      });
    } else if (isAuditor) {
      auditorAuthenticate.execute({
        data: {
          rut: payload.rut,
          password: payload.password,
          token: auditorToken,
        },
      });
    } else {
      execute({
        data: payload,
      });
    }
  };

  const localCurrentUser = useMemo(() => {
    if (typeof window === "undefined") return null;
    const user = localStorage.getItem("user");
    return user ? JSON.parse(user) : null;
  }, [currentUser]);

  useEffect(() => {
    if (!isLogged) return;
    if (!refreshTokenApi.loading && refreshTokenApi.data) {
      const updatedUser = {
        expirationAt: refreshTokenApi.data.expirationAt,
        issueAt: refreshTokenApi.data.issueAt,
        token: refreshTokenApi.data.token,
        refreshToken: refreshTokenApi.data.refreshToken,
        user: currentUser.user,
      };

      onRefreshToken(updatedUser);
      localStorage.setItem("token", refreshTokenApi.data.token);
      localStorage.setItem(
        "refreshToken",
        refreshTokenApi.data.refreshToken as string,
      );
      localStorage.setItem("user", JSON.stringify(updatedUser));
      setIsTokenNearExpiration(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refreshTokenApi.data]);

  const logout = useCallback(() => {
    onLogout();
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("refreshToken");
    localStorage.removeItem("modalChangePassword");

    setIsTokenNearExpiration(false);
  }, [onLogout]);

  const handleLogin = useCallback(
    (data: TCurrentUser) => {
      const currentUser = {
        expirationAt: data.expirationAt,
        issueAt: data.issueAt,
        token: data.token,
        refreshToken: data.refreshToken,
        user: {
          fullName: data.user.fullName,
          email: data.user.email,
          rol: data.user.rol,
          rut: data.user.rut,
          rut_accionista: data.user.rut_empoderado ?? data.user.rut_accionista,
          principal: data.user.principal,
          reminders: data.user.reminders,
          needs_password_change: data.user.needs_password_change,
          is_corredor: data.user.is_corredor,
        },
      };

      onLogin(currentUser);

      localStorage.setItem("token", data.token);
      localStorage.setItem("refreshToken", data.refreshToken as string);
      localStorage.setItem("user", JSON.stringify(currentUser));
      setIsLoading(false);
    },
    [onLogin],
  );

  const handleMigratePassword = useCallback((data: any) => {
    const searchParams = new URLSearchParams();
    searchParams.append("rut", data.user.rut);
    searchParams.append("rut2", data.user.rut_empoderado ?? "");
    searchParams.append(
      "needs_password_change",
      data.user.needs_password_change ?? "",
    );
    navigate(`?${searchParams.toString()}`);
  }, []);

  const handleRefreshToken = useCallback((eOrIsBackground?: any) => {
    const isBackground =
      typeof eOrIsBackground === "boolean" ? eOrIsBackground : false;
    const refreshToken = localStorage.getItem("refreshToken");
    refreshTokenApi.execute({
      data: {
        refreshToken,
      },
      silent: isBackground,
    });
  }, []);

  const verifyAdminUser = () => {
    const envSecret = (window as any).ENV?.PUBLIC_SECRET_KEY;
    if (!envSecret) {
      console.error("ENV not loaded yet");
      return;
    }
    verifyAdminSecret.execute({
      data: {
        id: adminId?.replaceAll(" ", "+"),
        secret: envSecret,
      },
      onError: () => {
        navigate("/");
      },
      onSuccess: (resp) => {
        resp.data?.data ? setIsAdmin(true) : navigate("/");
      },
    });
  };

  const verifyAuditorUser = () => {
    if (!auditorToken) {
      navigate("/");
      return;
    }
    verifyAuditorTokenApi.execute({
      data: { token: auditorToken },
      onError: () => navigate("/"),
      onSuccess: (resp) => {
        resp.data?.valid ? setIsAuditor(true) : navigate("/");
      },
    });
  };

  const verifyToken = useCallback(() => {
    // Only run in browser, not during SSR
    if (typeof window === "undefined") {
      return;
    }

    const user = localStorage.getItem("user");

    if (!user) {
      setIsLoading(false);
      logout();
      return;
    }

    const parseUser = user ? JSON.parse(user) : null;

    const isExpired = (expirationAt: number) => {
      const expiration = dayjs(expirationAt * 1000);
      const now = dayjs();

      if (now.isAfter(expiration)) {
        return true;
      }

      return false;
    };

    const expired = isExpired(parseUser?.expirationAt);

    if (expired) {
      logout();
      setIsLoading(false);
    } else {
      handleLogin(parseUser);
    }

    setIsLoading(false);
  }, [logout, handleLogin]);

  useEffect(() => {
    if (data && data?.status !== 400 && !error) {
      const isAccionista = data.user.rol === "Accionistas";

      // const dataMock = {
      //   token: null,
      //   refreshToken: null,
      //   expirationAt: null,
      //   issueAt: null,
      //   user: {
      //     fullName: null,
      //     rut: "99014378-4",
      //     rut_empoderado: "99014380-4",
      //     needs_password_change: true,
      //     email: null,
      //     rol: "corredor",
      //   },
      // };
      const needPasswordChange = data.user.needs_password_change;
      if (needPasswordChange && !isAccionista) {
        handleMigratePassword(data);
      } else {
        handleLogin(data);
      }
    }
  }, [data, error]);

  useEffect(() => {
    if (
      adminAuthenticate.data &&
      adminAuthenticate.data?.status !== 400 &&
      !adminAuthenticate.error
    ) {
      handleLogin(adminAuthenticate.data);
      localStorage.setItem("loginId", adminId ?? "");
    }
  }, [adminAuthenticate.data, adminAuthenticate.error]);

  useEffect(() => {
    if (
      auditorAuthenticate.data &&
      auditorAuthenticate.data?.status !== 400 &&
      !auditorAuthenticate.error
    ) {
      handleLogin(auditorAuthenticate.data);
    }
  }, [auditorAuthenticate.data, auditorAuthenticate.error]);

  useEffect(() => {
    // Only run in browser, not during SSR
    if (typeof window === "undefined") {
      setIsLoading(false);
      return;
    }

    verifyToken();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (currentUser.expirationAt) {
      startInterval();
    }

    return () => clearInterval(intervaloRef.current);
  }, [currentUser]);

  const isRefreshingRef = useRef(false);

  const startInterval = () => {
    if (intervaloRef.current) {
      clearInterval(intervaloRef.current);
    }

    intervaloRef.current = setInterval(() => {
      const user = currentUser;

      if (!user) {
        setIsTokenNearExpiration(false);
        return;
      }

      const expirationAt = user.expirationAt * 1000;

      if (expirationAt) {
        const expiration = dayjs(expirationAt);
        const now = dayjs();
        const diffInSeconds = expiration.diff(now, "second");

        const lastActivityStr = localStorage.getItem("lastActivity");
        const lastActivity = lastActivityStr
          ? parseInt(lastActivityStr, 10)
          : 0;
        const inactiveMs = Date.now() - lastActivity;
        const inactivityThresholdMs = 15 * 60 * 1000; // 15 minutos exactos de inactividad

        if (inactiveMs >= inactivityThresholdMs) {
          setIsTokenNearExpiration(true);
        } else {
          setIsTokenNearExpiration(false);

          if (diffInSeconds <= 35) {
            if (!isRefreshingRef.current) {
              isRefreshingRef.current = true;
              handleRefreshToken(true); // Refresco en segundo plano silencioso
            }
          } else {
            isRefreshingRef.current = false;
          }
        }
      }
    }, 5000);
  };

  return {
    logout,
    fetchLoading: loading || adminAuthenticate.loading || auditorAuthenticate.loading,
    isLoading,
    authError: errorData?.response?.data,
    hasError:
      error ||
      data?.status === 400 ||
      adminAuthenticate.error ||
      adminAuthenticate.data?.status === 400 ||
      auditorAuthenticate.error ||
      auditorAuthenticate.data?.status === 400,
    signIn,
    isLogged,
    currentUser: localCurrentUser || currentUser,
    handleRefreshToken,
    isTokenNearExpiration,
    verifyAdminUser,
    verifyAuditorUser,
    isAdmin,
    isAuditor,
    reset,
  };
};
