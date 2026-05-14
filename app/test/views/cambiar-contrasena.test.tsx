import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { createAuthWrapper, createApiMock } from "../helpers/viewMocks";

vi.mock("@remix-run/react", () => ({
  useNavigate: () => vi.fn(),
  useSearchParams: () => [new URLSearchParams(), vi.fn()],
  Link: ({ children, to }: any) => <a href={to}>{children}</a>,
}));

const mockResetSelf = createApiMock();
const mockResetAdmin = createApiMock();
const mockGetParams = createApiMock();

vi.mock("~/api", () => ({
  useResetPasswordSelf: () => mockResetSelf,
  useResetPasswordAdmin: () => mockResetAdmin,
}));

vi.mock("~/api/Parameters.api", () => ({
  useGetParameterByCode: () => mockGetParams,
}));

vi.mock("~/UI/atoms/Button/Button", () => ({
  default: ({ children, onClick, disabled, ...props }: any) => (
    <button onClick={onClick} type={props.type || "button"} disabled={disabled}>
      {children}
    </button>
  ),
}));

vi.mock("~/UI/atoms/Input/SimpleInput", () => ({
  default: ({ title, type, endIcon, ...props }: any) => (
    <div data-testid={`input-${title}`}>
      <label>{title}</label>
      <input type={type || "text"} disabled={props.disabled} />
      {endIcon && <span data-testid={`icon-${title}`}>{endIcon}</span>}
    </div>
  ),
}));

import CambiarContrasena from "~/routes/dashboard.cambiar-contrasena";

describe("Cambiar Contraseña", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    Object.assign(mockResetSelf, createApiMock());
    Object.assign(mockResetAdmin, createApiMock());
    Object.assign(mockGetParams, createApiMock());
  });

  it("renderiza el título", () => {
    const { Wrapper } = createAuthWrapper();
    render(<Wrapper><CambiarContrasena /></Wrapper>);
    expect(screen.getByText("Cambiar contraseña")).toBeInTheDocument();
  });

  it("renderiza los 3 campos de contraseña", () => {
    const { Wrapper } = createAuthWrapper();
    render(<Wrapper><CambiarContrasena /></Wrapper>);
    expect(screen.getByText("Contraseña actual")).toBeInTheDocument();
    expect(screen.getByText("Nueva contraseña")).toBeInTheDocument();
    expect(screen.getByText("Repita su contraseña")).toBeInTheDocument();
  });

  it("renderiza el botón Aceptar", () => {
    const { Wrapper } = createAuthWrapper();
    render(<Wrapper><CambiarContrasena /></Wrapper>);
    expect(screen.getByText("Aceptar")).toBeInTheDocument();
  });

  it("llama a getParameterByCode al montar", () => {
    const { Wrapper } = createAuthWrapper();
    render(<Wrapper><CambiarContrasena /></Wrapper>);
    expect(mockGetParams.execute).toHaveBeenCalled();
  });

  it("muestra los íconos de ojo para toggle de contraseña", () => {
    const { Wrapper } = createAuthWrapper();
    render(<Wrapper><CambiarContrasena /></Wrapper>);
    expect(screen.getByTestId("icon-Contraseña actual")).toBeInTheDocument();
    expect(screen.getByTestId("icon-Nueva contraseña")).toBeInTheDocument();
    expect(screen.getByTestId("icon-Repita su contraseña")).toBeInTheDocument();
  });

  it("muestra requisitos de contraseña", () => {
    const { Wrapper } = createAuthWrapper();
    render(<Wrapper><CambiarContrasena /></Wrapper>);
    expect(screen.getByText(/mayúscula/i)).toBeInTheDocument();
  });
});
