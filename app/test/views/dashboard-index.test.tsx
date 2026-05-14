import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";

// Mock Remix
const mockNavigate = vi.fn();
vi.mock("@remix-run/react", () => ({
  useNavigate: () => mockNavigate,
  Link: ({ children, to }: any) => <a href={to}>{children}</a>,
}));

// Mock API
const mockSkipReminders = { execute: vi.fn(), loading: false };
vi.mock("~/api/Users.api", () => ({
  useSkipReminders: () => mockSkipReminders,
}));

// Mock components
vi.mock("~/UI/atoms/Card/AnnouncementsCard", () => ({
  default: ({ title, subTitle, href }: any) => (
    <div data-testid={`card-${title}`}>
      <a href={href}>{title}</a>
      {subTitle && <span>{subTitle}</span>}
    </div>
  ),
}));

vi.mock("~/UI/organisms/ModalChangePassword/ModalChangePassword", () => ({
  ModalChangePassword: ({ isOpen }: any) =>
    isOpen ? <div data-testid="modal-change-password" /> : null,
}));

// Mock AuthContext
import { AuthContext } from "~/contexts/ContextAuth";
import { createAuthWrapper, mockAccionistaUser } from "../helpers/viewMocks";

import DashboardIndex from "~/routes/dashboard._index";

describe("Dashboard Index (Vista principal)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("muestra el saludo con el nombre del usuario", () => {
    const { Wrapper } = createAuthWrapper();
    render(
      <Wrapper>
        <DashboardIndex />
      </Wrapper>,
    );

    expect(screen.getByText(/Bienvenido/)).toBeInTheDocument();
    expect(screen.getByText(/Juan Pérez González/)).toBeInTheDocument();
  });

  it("muestra 'Administrador' cuando el rol es Administrator", () => {
    const { Wrapper } = createAuthWrapper({
      user: { ...mockAccionistaUser.user, rol: "Administrator" },
    });
    render(
      <Wrapper>
        <DashboardIndex />
      </Wrapper>,
    );

    expect(screen.getByText(/Administrador/)).toBeInTheDocument();
  });

  it("renderiza las 6 tarjetas de anuncios", () => {
    const { Wrapper } = createAuthWrapper();
    render(
      <Wrapper>
        <DashboardIndex />
      </Wrapper>,
    );

    expect(screen.getByText("Fecha de pago de dividendo")).toBeInTheDocument();
    expect(screen.getByText("Fecha de junta de accionista")).toBeInTheDocument();
    expect(screen.getByText("Link de interés")).toBeInTheDocument();
    expect(screen.getByText("Hechos esenciales")).toBeInTheDocument();
    expect(screen.getByText("Preguntas frecuentes")).toBeInTheDocument();
    expect(
      screen.getByText("Comunicaciones enviadas al accionista"),
    ).toBeInTheDocument();
  });

  it("las tarjetas tienen los enlaces correctos", () => {
    const { Wrapper } = createAuthWrapper();
    render(
      <Wrapper>
        <DashboardIndex />
      </Wrapper>,
    );

    expect(
      screen.getByText("Fecha de pago de dividendo").closest("a"),
    ).toHaveAttribute("href", "/dashboard/fecha-de-pago-de-dividendo");

    expect(
      screen.getByText("Hechos esenciales").closest("a"),
    ).toHaveAttribute("href", "/dashboard/hechos-esenciales");

    expect(
      screen.getByText("Preguntas frecuentes").closest("a"),
    ).toHaveAttribute("href", "/dashboard/preguntas-frecuentes");
  });

  it("no muestra el modal de cambio de contraseña por defecto", () => {
    const { Wrapper } = createAuthWrapper();
    render(
      <Wrapper>
        <DashboardIndex />
      </Wrapper>,
    );

    expect(screen.queryByTestId("modal-change-password")).not.toBeInTheDocument();
  });

  it("muestra el modal de cambio de contraseña cuando isOpenModalChangePassword es true", () => {
    const contextValue = {
      currentUser: mockAccionistaUser,
      isLogged: true,
      logout: vi.fn(),
      signIn: vi.fn(),
      isLoading: false,
      fetchLoading: false,
      hasError: false,
      reset: vi.fn(),
      isAdmin: false,
      setIsOpenModalChangePassword: vi.fn(),
      isOpenModalChangePassword: true,
      authError: null,
    };

    render(
      <AuthContext.Provider value={contextValue}>
        <DashboardIndex />
      </AuthContext.Provider>,
    );

    expect(screen.getByTestId("modal-change-password")).toBeInTheDocument();
  });
});
