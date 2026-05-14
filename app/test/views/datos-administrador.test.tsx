import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { createApiMock, mockAccionistaUser } from "../helpers/viewMocks";
import React from "react";
import { AuthContext } from "~/contexts/ContextAuth";

vi.mock("@remix-run/react", () => ({
  useNavigate: () => vi.fn(),
  useSearchParams: () => [new URLSearchParams(), vi.fn()],
  Link: ({ children, to }: any) => <a href={to}>{children}</a>,
}));

const mockGetUserDataAdmin = createApiMock();
const mockUpdateUserDataAdmin = createApiMock();

vi.mock("~/api/Users.api", () => ({
  useGetUserDataAdmin: () => mockGetUserDataAdmin,
  useUpdateUserDataAdmin: () => mockUpdateUserDataAdmin,
}));

vi.mock("~/UI/atoms/Button/Button", () => ({
  default: ({ children, onClick, type, disabled, ...props }: any) => (
    <button onClick={onClick} type={type || "button"} disabled={disabled}>
      {children}
    </button>
  ),
}));

vi.mock("~/UI/atoms/Input/SimpleInput", () => ({
  default: ({ title, disabled, value, ...props }: any) => (
    <div data-testid={`input-${title}`}>
      <label>{title}</label>
      <input disabled={disabled} value={value || ""} readOnly />
    </div>
  ),
}));

vi.mock("~/UI/atoms/Select/SimpleSelect", () => ({
  default: ({ title, options, ...props }: any) => (
    <div data-testid={`select-${title}`}>
      <label>{title}</label>
      <select {...props}>
        {options?.map((opt: any) => (
          <option key={opt.cod} value={opt.cod}>{opt.val}</option>
        ))}
      </select>
    </div>
  ),
}));

import DatosAdmin from "~/routes/dashboard.datos-del-administrador";

const createAdminWrapper = (overrides = {}) => {
  const adminUser = {
    ...mockAccionistaUser,
    user: {
      ...mockAccionistaUser.user,
      rol: "Administrator",
      principal: true,
    },
  };

  const contextValue = {
    currentUser: { ...adminUser, ...overrides },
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

  return { Wrapper, contextValue };
};

describe("Datos del Administrador", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    Object.assign(mockGetUserDataAdmin, createApiMock());
    Object.assign(mockUpdateUserDataAdmin, createApiMock());
  });

  it("renderiza el título", () => {
    const { Wrapper } = createAdminWrapper();
    render(<Wrapper><DatosAdmin /></Wrapper>);
    expect(screen.getByText("Datos administrador")).toBeInTheDocument();
  });

  it("renderiza los campos del formulario", () => {
    const { Wrapper } = createAdminWrapper();
    render(<Wrapper><DatosAdmin /></Wrapper>);
    expect(screen.getByText("RUT")).toBeInTheDocument();
    expect(screen.getByText("Nombre")).toBeInTheDocument();
    expect(screen.getByText("Correo Electrónico")).toBeInTheDocument();
    expect(screen.getByText("Estado")).toBeInTheDocument();
  });

  it("el campo RUT está deshabilitado", () => {
    const { Wrapper } = createAdminWrapper();
    render(<Wrapper><DatosAdmin /></Wrapper>);
    const rutInput = screen.getByTestId("input-RUT").querySelector("input");
    expect(rutInput).toBeDisabled();
  });

  it("llama a la API al montar", () => {
    const { Wrapper } = createAdminWrapper();
    render(<Wrapper><DatosAdmin /></Wrapper>);
    expect(mockGetUserDataAdmin.execute).toHaveBeenCalled();
  });

  it("muestra texto de confirmación en el modal", () => {
    const { Wrapper } = createAdminWrapper();
    render(<Wrapper><DatosAdmin /></Wrapper>);
    expect(
      screen.getByText("¿Está seguro que desea editar los datos?"),
    ).toBeInTheDocument();
  });

  it("no renderiza nada si el usuario no es admin", () => {
    const { Wrapper } = createAdminWrapper({
      user: { ...mockAccionistaUser.user, rol: "Accionistas" },
    });
    const { container } = render(<Wrapper><DatosAdmin /></Wrapper>);
    expect(screen.queryByText("Datos administrador")).not.toBeInTheDocument();
  });
});
