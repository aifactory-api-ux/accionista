import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { createApiMock, mockAccionistaUser } from "../helpers/viewMocks";
import React from "react";
import { AuthContext } from "~/contexts/ContextAuth";

vi.mock("@remix-run/react", () => ({
  useNavigate: () => vi.fn(),
  useLocation: () => ({ search: "" }),
  useSearchParams: () => [new URLSearchParams(), vi.fn()],
  Link: ({ children, to }: any) => <a href={to}>{children}</a>,
}));

const mockShareholderConsultation = createApiMock();

vi.mock("~/api/ShareholderConsultation", () => ({
  useGetShareholderConsultation: () => mockShareholderConsultation,
}));

vi.mock("~/UI/atoms/Button/Button", () => ({
  default: ({ children, onClick, ...props }: any) => (
    <button onClick={onClick} type={props.type || "button"}>{children}</button>
  ),
}));

vi.mock("~/UI/atoms/Input/SimpleInput", () => ({
  default: ({ title, ...props }: any) => (
    <div data-testid={`input-${title}`}>
      <label>{title}</label>
      <input {...props} />
    </div>
  ),
}));

vi.mock("~/UI/molecules", () => ({
  InfoBox: ({ title, message }: any) => (
    <div data-testid="info-box"><span>{title}</span></div>
  ),
}));

import ConsultasAccionista from "~/routes/dashboard.consultas-accionistas._index";

const createCorredorWrapper = () => {
  const corredorUser = {
    ...mockAccionistaUser,
    user: {
      ...mockAccionistaUser.user,
      is_corredor: true,
      rol: "Corredores",
    },
  };

  const contextValue = {
    currentUser: corredorUser,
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

describe("Consultas Accionista", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    Object.assign(mockShareholderConsultation, createApiMock());
  });

  it("renderiza el título", () => {
    const { Wrapper } = createCorredorWrapper();
    render(<Wrapper><ConsultasAccionista /></Wrapper>);
    expect(screen.getByText("Consultas accionista")).toBeInTheDocument();
  });

  it("renderiza el campo de RUT", () => {
    const { Wrapper } = createCorredorWrapper();
    render(<Wrapper><ConsultasAccionista /></Wrapper>);
    expect(screen.getByText("RUT")).toBeInTheDocument();
  });

  it("renderiza el botón Buscar", () => {
    const { Wrapper } = createCorredorWrapper();
    render(<Wrapper><ConsultasAccionista /></Wrapper>);
    expect(screen.getByText("Buscar")).toBeInTheDocument();
  });

  it("no renderiza nada si el usuario no es corredor", () => {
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

    const { container } = render(<Wrapper><ConsultasAccionista /></Wrapper>);
    expect(screen.queryByText("Consultas accionista")).not.toBeInTheDocument();
  });

  it("muestra loader cuando está cargando", () => {
    Object.assign(mockShareholderConsultation, createApiMock({ loading: true }));
    const { Wrapper } = createCorredorWrapper();
    const { container } = render(<Wrapper><ConsultasAccionista /></Wrapper>);
    expect(container.querySelector(".loader")).toBeInTheDocument();
  });
});
