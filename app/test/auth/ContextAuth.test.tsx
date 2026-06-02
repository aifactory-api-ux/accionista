import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { AuthProvider } from "~/contexts/ContextAuth";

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
    get length() {
      return Object.keys(store).length;
    },
    key: vi.fn((index: number) => Object.keys(store)[index] ?? null),
  };
})();

Object.defineProperty(window, "localStorage", { value: localStorageMock });

// Mock useLocation and useNavigate
const mockNavigate = vi.fn();
let mockPathname = "/dashboard";

vi.mock("@remix-run/react", () => ({
  useLocation: () => ({ pathname: mockPathname }),
  useNavigate: () => mockNavigate,
}));

// Mock useAuth
const defaultAuthMock = {
  currentUser: {
    token: "test-token",
    refreshToken: "refresh-token",
    expirationAt: 9999999999,
    issueAt: "2024-01-01",
    user: {
      fullName: "Test User",
      email: "test@test.com",
      rol: "Accionistas",
      rut: "12.345.678-9",
      rut_accionista: "12.345.678-9",
      principal: false,
      reminders: null,
      needs_password_change: false,
      is_corredor: false,
    },
  },
  isLogged: true,
  isLoading: false,
  fetchLoading: false,
  hasError: false,
  logout: vi.fn(),
  signIn: vi.fn(),
  handleRefreshToken: vi.fn(),
  isTokenNearExpiration: false,
  reset: vi.fn(),
  verifyAdminUser: vi.fn(),
  verifyAuditorUser: vi.fn(),
  isAdmin: false,
  isAuditor: false,
  authError: null,
};

let authMock = { ...defaultAuthMock };

vi.mock("~/hooks", () => ({
  useAuth: () => authMock,
}));

vi.mock("~/UI/organisms/ModalSessionExpired", () => ({
  ModalSessionExpired: () => <div data-testid="modal-session-expired" />,
}));

const setRole = (rol: string, principal = false) => {
  authMock = {
    ...defaultAuthMock,
    currentUser: {
      ...defaultAuthMock.currentUser,
      user: { ...defaultAuthMock.currentUser.user, rol, principal },
    },
  };
};

const TestChild = () => <div data-testid="child-content">Contenido protegido</div>;

describe("ContextAuth - Rutas Accionista", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorageMock.clear();
    authMock = { ...defaultAuthMock };
    mockPathname = "/dashboard";
  });

  // ===== RUTAS COMUNES =====
  describe("Rutas comunes (commonAllowedRoutes)", () => {
    const commonRoutes = [
      "/dashboard",
      "/dashboard/hechos-esenciales",
      "/dashboard/preguntas-frecuentes",
      "/dashboard/links-de-interes",
      "/dashboard/cambiar-contrasena",
      "/dashboard/comunicaciones-enviadas-al-accionista",
      "/dashboard/fecha-de-junta-de-accionista",
      "/dashboard/fecha-de-pago-de-dividendo",
    ];

    it.each(commonRoutes)(
      "permite acceso a %s para Accionista",
      (route) => {
        mockPathname = route;
        setRole("Accionistas");

        render(
          <AuthProvider>
            <TestChild />
          </AuthProvider>,
        );

        expect(screen.getByTestId("child-content")).toBeInTheDocument();
      },
    );
  });

  // ===== RUTAS DE CONSULTAS =====
  describe("Rutas de consultas", () => {
    const consultaRoutes = [
      "/dashboard/consultas",
      "/dashboard/consultas/consulta-de-saldos",
      "/dashboard/consultas/consulta-de-dividendos",
      "/dashboard/consultas/situacion-legal-de-las-acciones",
      "/dashboard/consultas/consulta-de-ubicacion-de-los-titulos",
    ];

    it.each(consultaRoutes)(
      "permite acceso a %s para Accionista",
      (route) => {
        mockPathname = route;
        setRole("Accionistas");

        render(
          <AuthProvider>
            <TestChild />
          </AuthProvider>,
        );

        expect(screen.getByTestId("child-content")).toBeInTheDocument();
      },
    );
  });

  // ===== RUTAS DE CERTIFICADOS =====
  describe("Rutas de certificados", () => {
    const certificadoRoutes = [
      "/dashboard/certificados",
      "/dashboard/certificados/certificado-de-saldos",
      "/dashboard/certificados/certificado-de-dividendos",
      "/dashboard/certificados/certificado-de-inversion-para-patente-municipal",
      "/dashboard/certificados/certificado-tributario",
      "/dashboard/certificados/certificado-tributario-inversiones-nuevo-57-bis",
    ];

    it.each(certificadoRoutes)(
      "permite acceso a %s para Accionista",
      (route) => {
        mockPathname = route;
        setRole("Accionistas");

        render(
          <AuthProvider>
            <TestChild />
          </AuthProvider>,
        );

        expect(screen.getByTestId("child-content")).toBeInTheDocument();
      },
    );
  });

  // ===== DATOS DEL ACCIONISTA =====
  describe("Datos del accionista", () => {
    it("permite acceso a /dashboard/datos-del-accionista", () => {
      mockPathname = "/dashboard/datos-del-accionista";
      setRole("Accionistas");

      render(
        <AuthProvider>
          <TestChild />
        </AuthProvider>,
      );

      expect(screen.getByTestId("child-content")).toBeInTheDocument();
    });
  });

  // ===== RUTAS NO PERMITIDAS PARA ACCIONISTA =====
  describe("Rutas NO permitidas para Accionista", () => {
    const forbiddenRoutes = [
      "/dashboard/consultas-apoderado",
      "/dashboard/consultas-apoderado/consulta-de-saldos",
      "/dashboard/certificados-apoderado",
      "/dashboard/certificados-apoderado/certificado-de-saldos",
      "/dashboard/datos-del-apoderado",
      "/dashboard/consultas-accionistas",
      "/dashboard/consultas-accionistas/disponibilidad-de-saldo-de-acciones",
      "/dashboard/mantenedor/parametros",
      "/dashboard/mantenedor/control-liberacion-certificados",
      "/dashboard/ruta-inventada",
    ];

    it.each(forbiddenRoutes)(
      "bloquea acceso a %s para Accionista",
      (route) => {
        mockPathname = route;
        setRole("Accionistas");

        render(
          <AuthProvider>
            <TestChild />
          </AuthProvider>,
        );

        expect(screen.queryByTestId("child-content")).not.toBeInTheDocument();
      },
    );
  });

  // ===== RUTAS CORREDOR =====
  describe("Rutas permitidas para Corredor", () => {
    const corredorRoutes = [
      "/dashboard/consultas-apoderado",
      "/dashboard/consultas-apoderado/consulta-de-saldos",
      "/dashboard/consultas-apoderado/consulta-de-dividendos",
      "/dashboard/consultas-apoderado/situacion-legal-de-las-acciones",
      "/dashboard/consultas-apoderado/consulta-de-ubicacion-de-los-titulos",
      "/dashboard/consultas-apoderado/cartola-de-movimientos-y-saldos",
      "/dashboard/certificados-apoderado",
      "/dashboard/certificados-apoderado/certificado-de-saldos",
      "/dashboard/certificados-apoderado/certificado-de-dividendos",
      "/dashboard/certificados-apoderado/certificado-de-inversion-para-patente-municipal",
      "/dashboard/certificados-apoderado/certificado-tributario",
      "/dashboard/certificados-apoderado/certificado-tributario-inversiones-nuevo-57-bis",
      "/dashboard/datos-del-apoderado",
      "/dashboard/consultas-accionistas",
      "/dashboard/consultas-accionistas/disponibilidad-de-saldo-de-acciones",
      "/dashboard/consultas-accionistas/situacion-legal-de-las-acciones",
      "/dashboard/consultas-accionistas/registro-de-firma-del-accionista",
      "/dashboard/consultas-accionistas/ubicacion-de-titulos",
    ];

    it.each(corredorRoutes)(
      "permite acceso a %s para Corredor",
      (route) => {
        mockPathname = route;
        setRole("Corredor");

        render(
          <AuthProvider>
            <TestChild />
          </AuthProvider>,
        );

        expect(screen.getByTestId("child-content")).toBeInTheDocument();
      },
    );
  });

  describe("Rutas NO permitidas para Corredor", () => {
    const forbiddenCorredorRoutes = [
      "/dashboard/consultas",
      "/dashboard/consultas/consulta-de-saldos",
      "/dashboard/certificados",
      "/dashboard/certificados/certificado-de-saldos",
      "/dashboard/datos-del-accionista",
      "/dashboard/mantenedor/parametros",
    ];

    it.each(forbiddenCorredorRoutes)(
      "bloquea acceso a %s para Corredor",
      (route) => {
        mockPathname = route;
        setRole("Corredor");

        render(
          <AuthProvider>
            <TestChild />
          </AuthProvider>,
        );

        expect(screen.queryByTestId("child-content")).not.toBeInTheDocument();
      },
    );
  });

  // ===== RUTAS ADMINISTRADOR =====
  describe("Rutas Administrador", () => {
    it("bloquea /dashboard/datos-del-accionista para Admin", () => {
      mockPathname = "/dashboard/datos-del-accionista";
      setRole("Administrator");

      render(
        <AuthProvider>
          <TestChild />
        </AuthProvider>,
      );

      expect(screen.queryByTestId("child-content")).not.toBeInTheDocument();
    });

    it("bloquea /dashboard/datos-del-apoderado para Admin", () => {
      mockPathname = "/dashboard/datos-del-apoderado";
      setRole("Administrator");

      render(
        <AuthProvider>
          <TestChild />
        </AuthProvider>,
      );

      expect(screen.queryByTestId("child-content")).not.toBeInTheDocument();
    });

    it("permite /dashboard/mantenedor/parametros para Admin principal", () => {
      mockPathname = "/dashboard/mantenedor/parametros";
      setRole("Administrator", true);

      render(
        <AuthProvider>
          <TestChild />
        </AuthProvider>,
      );

      expect(screen.getByTestId("child-content")).toBeInTheDocument();
    });

    it("bloquea /dashboard/mantenedor/parametros para Admin NO principal", () => {
      mockPathname = "/dashboard/mantenedor/parametros";
      setRole("Administrator", false);

      render(
        <AuthProvider>
          <TestChild />
        </AuthProvider>,
      );

      expect(screen.queryByTestId("child-content")).not.toBeInTheDocument();
    });

    it("permite /dashboard/mantenedor/control-liberacion-certificados para Admin principal", () => {
      mockPathname = "/dashboard/mantenedor/control-liberacion-certificados";
      setRole("Administrator", true);

      render(
        <AuthProvider>
          <TestChild />
        </AuthProvider>,
      );

      expect(screen.getByTestId("child-content")).toBeInTheDocument();
    });

    it("bloquea /dashboard/mantenedor/control-liberacion-certificados para Admin NO principal", () => {
      mockPathname = "/dashboard/mantenedor/control-liberacion-certificados";
      setRole("Administrator", false);

      render(
        <AuthProvider>
          <TestChild />
        </AuthProvider>,
      );

      expect(screen.queryByTestId("child-content")).not.toBeInTheDocument();
    });

    it("permite rutas comunes para Admin", () => {
      mockPathname = "/dashboard";
      setRole("Administrator");

      render(
        <AuthProvider>
          <TestChild />
        </AuthProvider>,
      );

      expect(screen.getByTestId("child-content")).toBeInTheDocument();
    });
  });

  // ===== CASOS EDGE =====
  describe("Casos edge", () => {
    it("permite cualquier ruta si no está logueado (isLogged false)", () => {
      mockPathname = "/dashboard/ruta-cualquiera";
      authMock = {
        ...defaultAuthMock,
        isLogged: false,
        isLoading: false,
      };

      render(
        <AuthProvider>
          <TestChild />
        </AuthProvider>,
      );

      expect(screen.getByTestId("child-content")).toBeInTheDocument();
    });

    it("permite cualquier ruta mientras está cargando (isLoading true)", () => {
      mockPathname = "/dashboard/ruta-cualquiera";
      authMock = {
        ...defaultAuthMock,
        isLoading: true,
      };

      render(
        <AuthProvider>
          <TestChild />
        </AuthProvider>,
      );

      expect(screen.getByTestId("child-content")).toBeInTheDocument();
    });
  });
});

// ─────────────────────────────────────────────────────────
// SUITE AUDITOR
// ─────────────────────────────────────────────────────────
describe("ContextAuth - Rutas Auditor", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorageMock.clear();
    authMock = { ...defaultAuthMock };
    mockPathname = "/dashboard";
  });

  describe("Rutas permitidas para Auditor", () => {
    const auditorAllowedRoutes = [
      "/dashboard",
      "/dashboard/hechos-esenciales",
      "/dashboard/preguntas-frecuentes",
      "/dashboard/links-de-interes",
      "/dashboard/cambiar-contrasena",
      "/dashboard/comunicaciones-enviadas-al-accionista",
      "/dashboard/fecha-de-junta-de-accionista",
      "/dashboard/fecha-de-pago-de-dividendo",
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
    ];

    it.each(auditorAllowedRoutes)(
      "permite acceso a %s para Auditor",
      (route) => {
        mockPathname = route;
        setRole("Auditor");

        render(
          <AuthProvider>
            <TestChild />
          </AuthProvider>,
        );

        expect(screen.getByTestId("child-content")).toBeInTheDocument();
      },
    );
  });

  describe("Rutas NO permitidas para Auditor", () => {
    const auditorForbiddenRoutes = [
      "/dashboard/datos-del-accionista",
      "/dashboard/datos-del-apoderado",
      "/dashboard/consultas",
      "/dashboard/consultas/consulta-de-saldos",
      "/dashboard/certificados",
      "/dashboard/mantenedor/parametros",
      "/dashboard/mantenedor/usuarios",
      "/dashboard/ruta-inventada",
    ];

    it.each(auditorForbiddenRoutes)(
      "bloquea acceso a %s para Auditor",
      (route) => {
        mockPathname = route;
        setRole("Auditor");

        render(
          <AuthProvider>
            <TestChild />
          </AuthProvider>,
        );

        expect(screen.queryByTestId("child-content")).not.toBeInTheDocument();
      },
    );
  });

  it("rol Auditor en default case permite cualquier ruta no listada si isRouteAllowed=true", () => {
    mockPathname = "/dashboard";
    setRole("Auditor");

    render(
      <AuthProvider>
        <TestChild />
      </AuthProvider>,
    );

    expect(screen.getByTestId("child-content")).toBeInTheDocument();
  });

  it("llama verifyAuditorUser cuando pathname es /auditor y usuario no está logueado", () => {
    mockPathname = "/auditor";
    authMock = {
      ...defaultAuthMock,
      isLogged: false,
      isLoading: false,
    };

    render(
      <AuthProvider>
        <TestChild />
      </AuthProvider>,
    );

    expect(authMock.verifyAuditorUser).toHaveBeenCalled();
  });

  it("muestra ModalSessionExpired cuando isTokenNearExpiration es true", () => {
    mockPathname = "/dashboard";
    authMock = {
      ...defaultAuthMock,
      isTokenNearExpiration: true,
    };

    render(
      <AuthProvider>
        <TestChild />
      </AuthProvider>,
    );

    expect(screen.getByTestId("modal-session-expired")).toBeInTheDocument();
  });

  it("isHome incluye /auditor (no redirige al dashboard inmediatamente)", () => {
    mockPathname = "/auditor";
    authMock = {
      ...defaultAuthMock,
      isLogged: false,
      isLoading: false,
    };

    render(
      <AuthProvider>
        <TestChild />
      </AuthProvider>,
    );

    // verifyAuditorUser debe ser llamado, no navigate("/")
    expect(authMock.verifyAuditorUser).toHaveBeenCalled();
    expect(mockNavigate).not.toHaveBeenCalledWith("/");
  });
});
