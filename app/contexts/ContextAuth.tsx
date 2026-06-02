import { useLocation, useNavigate } from "@remix-run/react";
import { createContext, useEffect, useMemo, useState } from "react";
import { useAuth } from "~/hooks";
import { TCurrentUser } from "~/store/auth";
import { Role } from "~/types";
import { ModalSessionExpired } from "~/UI/organisms/ModalSessionExpired";

const commonAllowedRoutes = [
  "/dashboard",
  "/dashboard/hechos-esenciales",
  "/dashboard/preguntas-frecuentes",
  "/dashboard/links-de-interes",
  "/dashboard/cambiar-contrasena",
  "/dashboard/comunicaciones-enviadas-al-accionista",
  "/dashboard/fecha-de-junta-de-accionista",
  "/dashboard/fecha-de-pago-de-dividendo",
];
const allowedRoutesAccionista = [
  "/dashboard/consultas",
  "/dashboard/consultas/consulta-de-saldos",
  "/dashboard/consultas/consulta-de-dividendos",
  "/dashboard/consultas/situacion-legal-de-las-acciones",
  "/dashboard/consultas/consulta-de-ubicacion-de-los-titulos",
  "/dashboard/certificados",
  "/dashboard/certificados/certificado-de-saldos",
  "/dashboard/certificados/certificado-de-dividendos",
  "/dashboard/certificados/certificado-de-inversion-para-patente-municipal",
  "/dashboard/certificados/certificado-tributario",
  "/dashboard/certificados/certificado-tributario-inversiones-nuevo-57-bis",
  "/dashboard/datos-del-accionista",
  ...commonAllowedRoutes,
];

const allowedRoutesApoderado = [
  "/dashboard/consultas-accionistas",
  "/dashboard/consultas-apoderado",
  "/dashboard/consultas-apoderado/cartola-de-movimientos-y-saldos",
  "/dashboard/consultas-apoderado/consulta-de-saldos",
  "/dashboard/consultas-apoderado/consulta-de-dividendos",
  "/dashboard/consultas-apoderado/situacion-legal-de-las-acciones",
  "/dashboard/consultas-apoderado/consulta-de-ubicacion-de-los-titulos",
  "/dashboard/certificados-apoderado",
  "/dashboard/certificados-apoderado/certificado-de-saldos",
  "/dashboard/certificados-apoderado/certificado-de-dividendos",
  "/dashboard/certificados-apoderado/certificado-de-inversion-para-patente-municipal",
  "/dashboard/certificados-apoderado/certificado-tributario",
  "/dashboard/certificados-apoderado/certificado-tributario-inversiones-nuevo-57-bis",
  "/dashboard/datos-del-apoderado",
  "/dashboard/consultas-accionistas/disponibilidad-de-saldo-de-acciones",
  "/dashboard/consultas-accionistas/situacion-legal-de-las-acciones",
  "/dashboard/consultas-accionistas/registro-de-firma-del-accionista",
  "/dashboard/consultas-accionistas/ubicacion-de-titulos",
  ...commonAllowedRoutes,
];

const adminNotAllowedRoutes: string[] = [
  "/dashboard/datos-del-accionista",
  "/dashboard/datos-del-apoderado",
];

const allowedRoutesAuditor = [
  "/dashboard",
  "/dashboard/consultas-accionistas",
  "/dashboard/consultas-accionistas/disponibilidad-de-saldo-de-acciones",
  "/dashboard/consultas-accionistas/situacion-legal-de-las-acciones",
  "/dashboard/consultas-accionistas/registro-de-firma-del-accionista",
  "/dashboard/consultas-accionistas/ubicacion-de-titulos",
  "/dashboard/consultas-apoderado",
  "/dashboard/consultas-apoderado/cartola-de-movimientos-y-saldos",
  "/dashboard/consultas-apoderado/consulta-de-saldos",
  "/dashboard/consultas-apoderado/consulta-de-dividendos",
  "/dashboard/consultas-apoderado/situacion-legal-de-las-acciones",
  "/dashboard/consultas-apoderado/consulta-de-ubicacion-de-los-titulos",
  "/dashboard/mantenedor/reporte-administrativo",
  ...commonAllowedRoutes,
];

export interface AuthContextProps {
  currentUser: TCurrentUser;
  isLogged: boolean;
  logout: () => void;
  signIn: (payload: {
    rut: string;
    rut2?: string;
    type?: string;
    password: string;
  }) => void;
  isLoading: boolean;
  fetchLoading: boolean;
  hasError: boolean;
  reset: () => void;
  isAdmin: boolean;
  isAuditor: boolean;
  setIsOpenModalChangePassword: (isOpen: boolean) => void;
  isOpenModalChangePassword: boolean;
  authError: any;
}

export const AuthContext = createContext<AuthContextProps>(
  null as unknown as AuthContextProps,
);

export type AuthProviderProps = {
  children: React.ReactNode;
};

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const {
    currentUser,
    isLogged,
    logout,
    signIn,
    isLoading,
    fetchLoading,
    hasError,
    handleRefreshToken,
    isTokenNearExpiration,
    reset,
    verifyAdminUser,
    verifyAuditorUser,
    isAdmin,
    isAuditor,
    authError,
  } = useAuth();

  const location = useLocation();
  const navigate = useNavigate();
  const [isOpenModalChangePassword, setIsOpenModalChangePassword] =
    useState(false);

  const isHome = ["/", "/admin", "/auditor"].includes(location.pathname);
  const value = useMemo(
    () => ({
      currentUser,
      isLogged,
      logout,
      signIn,
      isLoading,
      hasError,
      fetchLoading,
      reset,
      isAdmin,
      isAuditor,
      isOpenModalChangePassword,
      setIsOpenModalChangePassword,
      authError,
    }),
    [
      currentUser,
      isLogged,
      logout,
      signIn,
      reset,
      isLoading,
      hasError,
      fetchLoading,
      isAdmin,
      isAuditor,
      isOpenModalChangePassword,
      setIsOpenModalChangePassword,
      authError,
    ],
  );

  const allowedRoutesWithoutPasswordChange = [
    "/dashboard/cambiar-contrasena",
    "/dashboard",
  ];

  const needsPasswordChange = currentUser?.user?.needs_password_change;
  const notHaveReminders = currentUser?.user?.reminders === 0;

  const isAdminRoute = ["admin"].includes(location.pathname?.split("/")[1]);
  const isAuditorRoute = ["auditor"].includes(location.pathname?.split("/")[1]);

  const isRouteAllowed = useMemo(() => {
    if (isLoading || !isLogged) return true;

    const currentPath = location.pathname;

    switch (currentUser?.user?.rol) {
      case Role.ADMINISTRADOR: {
        const superAdminOptions = [
          "/dashboard/mantenedor/parametros",
          "/dashboard/mantenedor/control-liberacion-certificados",
          "/dashboard/mantenedor/editando-control-liberacion-certificados",
        ];

        const isAdminPrincipal = currentUser.user.principal;
        const cloneAdminNotAllowedRoutes = [...adminNotAllowedRoutes];

        if (!isAdminPrincipal) {
          cloneAdminNotAllowedRoutes.push(...superAdminOptions);
        }
        return !cloneAdminNotAllowedRoutes.includes(currentPath);
      }
      case Role.ACCIONISTA:
        return allowedRoutesAccionista.includes(currentPath);
      case Role.CORREDOR:
        return allowedRoutesApoderado.includes(currentPath);
      case Role.AUDITOR:
        return allowedRoutesAuditor.includes(currentPath);
      default:
        return true;
    }
  }, [currentUser?.user?.rol, location.pathname, isLoading, isLogged]);

  useEffect(() => {
    if (isLogged && isHome && !isLoading) {
      navigate("/dashboard");
    } else if (!isLogged && isAdminRoute && !isLoading) {
      verifyAdminUser();
    } else if (!isLogged && isAuditorRoute && !isLoading) {
      verifyAuditorUser();
    } else if (!isLogged && !isHome && !isLoading) {

      const hasAdminId = localStorage.getItem("loginId");
      if (hasAdminId) {
        navigate(`/admin?id=${hasAdminId}`);
        localStorage.removeItem("loginId");
      } else {
        navigate("/");
      }
    }
  }, [isLogged, isHome, navigate, isLoading]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem("lastActivity", Date.now().toString());
    }
  }, [location.pathname]);

  useEffect(() => {
    if (currentUser?.user) {
      const needsPasswordChange = currentUser.user.needs_password_change;
      const reminders = currentUser.user.reminders || 0;
      if (needsPasswordChange && reminders > 0) {
        const hasModalBeenOpened =
          globalThis !== undefined &&
          localStorage.getItem("modalChangePassword") === "true";
        if (!hasModalBeenOpened) {
          setIsOpenModalChangePassword(true);
          localStorage.setItem("modalChangePassword", "true");
        }
      }
    }
  }, [currentUser?.user]);

  useEffect(() => {
    if (
      needsPasswordChange !== null &&
      needsPasswordChange &&
      notHaveReminders
    ) {
      const currentLocation = location.pathname;
      const isAllowedRoute =
        allowedRoutesWithoutPasswordChange.includes(currentLocation);
      if (!isAllowedRoute) {
        navigate("/dashboard");
      }
      setIsOpenModalChangePassword(true);
    }
  }, [notHaveReminders, needsPasswordChange, location.pathname]);

  useEffect(() => {
    if (isLogged && !isLoading && !isRouteAllowed) {
      navigate("/dashboard");
    }
  }, [isRouteAllowed, isLogged, isLoading]);

  return (
    <AuthContext.Provider value={value}>
      {/* {isLoading ? null : isRouteAllowed ? children : null} */}
      {isRouteAllowed ? children : null}
      {isTokenNearExpiration && (
        <ModalSessionExpired
          isOpen={isTokenNearExpiration}
          onRefresh={handleRefreshToken}
          onLogout={logout}
        />
      )}
    </AuthContext.Provider>
  );
};
