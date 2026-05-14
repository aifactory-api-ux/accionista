import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { createApiMock, mockAccionistaUser } from "../helpers/viewMocks";
import React from "react";
import { AuthContext } from "~/contexts/ContextAuth";

vi.mock("@remix-run/react", () => ({
  useNavigate: () => vi.fn(),
  useLocation: () => ({ search: "", pathname: "/" }),
  useSearchParams: () => [new URLSearchParams(), vi.fn()],
  Link: ({ children, to }: any) => <a href={to}>{children}</a>,
}));

const mockGetParameterByCode = createApiMock();
const mockGetParameters = createApiMock();
const mockUpdateParameters = createApiMock();

vi.mock("~/api/Parameters.api", () => ({
  useGetParameterByCode: () => mockGetParameterByCode,
  useGetParameters: () => mockGetParameters,
  useUpdateParameters: () => mockUpdateParameters,
}));

vi.mock("~/UI/atoms/Button/Button", () => ({
  default: ({ children, onClick, ...props }: any) => (
    <button onClick={onClick} type={props.type || "button"}>{children}</button>
  ),
}));

vi.mock("~/UI/atoms/Input/SimpleInput", () => ({
  default: ({ title, ...props }: any) => (
    <div><label>{title}</label><input {...props} /></div>
  ),
}));

vi.mock("~/UI/atoms/Select/SimpleSelect", () => ({
  default: ({ title, ...props }: any) => (
    <div><label>{title}</label><select {...props} /></div>
  ),
}));

import Parametros from "~/routes/dashboard.mantenedor.parametros";

const createAdminWrapper = () => {
  const contextValue = {
    currentUser: {
      ...mockAccionistaUser,
      user: { ...mockAccionistaUser.user, rol: "Administrator", principal: true },
    },
    isLogged: true,
    logout: vi.fn(),
    signIn: vi.fn(),
    isLoading: false,
    fetchLoading: false,
    hasError: false,
    reset: vi.fn(),
    isAdmin: true,
    setIsOpenModalChangePassword: vi.fn(),
    isOpenModalChangePassword: false,
    authError: null,
  };

  const Wrapper = ({ children }: { children: React.ReactNode }) => (
    <AuthContext.Provider value={contextValue}>{children}</AuthContext.Provider>
  );
  return { Wrapper };
};

describe("Mantenedor Parámetros", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    Object.assign(mockGetParameterByCode, createApiMock());
    Object.assign(mockGetParameters, createApiMock());
    Object.assign(mockUpdateParameters, createApiMock());
  });

  it("renderiza el título", () => {
    const { Wrapper } = createAdminWrapper();
    render(<Wrapper><Parametros /></Wrapper>);
    expect(screen.getByText("Parámetros")).toBeInTheDocument();
  });

  it("renderiza secciones de configuración", () => {
    const { Wrapper } = createAdminWrapper();
    render(<Wrapper><Parametros /></Wrapper>);
    expect(screen.getByText("Configuración de contraseña")).toBeInTheDocument();
    expect(screen.getByText("Notificaciones")).toBeInTheDocument();
  });

  it("renderiza botones Cancelar y Aceptar", () => {
    const { Wrapper } = createAdminWrapper();
    render(<Wrapper><Parametros /></Wrapper>);
    expect(screen.getAllByText("Cancelar").length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText("Aceptar").length).toBeGreaterThanOrEqual(1);
  });

  it("no renderiza nada si el usuario no es admin", () => {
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
      isOpenModalChangePassword: false,
      authError: null,
    };
    const Wrapper = ({ children }: { children: React.ReactNode }) => (
      <AuthContext.Provider value={contextValue}>{children}</AuthContext.Provider>
    );
    const { container } = render(<Wrapper><Parametros /></Wrapper>);
    expect(screen.queryByText("Parámetros")).not.toBeInTheDocument();
  });
});
