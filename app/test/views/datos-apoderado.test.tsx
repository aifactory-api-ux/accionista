import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { createAuthWrapper, createApiMock } from "../helpers/viewMocks";

vi.mock("@remix-run/react", () => ({
  useNavigate: () => vi.fn(),
  useSearchParams: () => [new URLSearchParams(), vi.fn()],
  Link: ({ children, to }: any) => <a href={to}>{children}</a>,
}));

const mockGetDetails = createApiMock();
const mockGetShareholderDetails = createApiMock();
const mockGetChanges = createApiMock();
const mockRequestChange = createApiMock();

vi.mock("~/api", () => ({
  useGetUserDataDetails: () => mockGetDetails,
  useGetShareholderDetails: () => mockGetShareholderDetails,
  useGetShareHolderRequestChanges: () => mockGetChanges,
  useShareHolderRequestChange: () => mockRequestChange,
}));

vi.mock("~/UI/atoms/Button/Button", () => ({
  default: ({ children, onClick, type, disabled, skeleton, ...props }: any) => (
    <button onClick={onClick} type={type || "button"} disabled={disabled || skeleton}>
      {children}
    </button>
  ),
}));

vi.mock("~/UI/atoms/Input/SimpleInput", () => ({
  default: ({ title, hint, disabled, value, hasError, ...props }: any) => (
    <div data-testid={`input-${title}`}>
      <label>{title}</label>
      <input
        disabled={disabled}
        value={value || ""}
        placeholder={props.placeholder}
        onChange={props.onChange}
        readOnly={!props.onChange}
      />
      {hint && <span data-testid={`hint-${title}`}>{typeof hint === "string" ? hint : "hint-element"}</span>}
    </div>
  ),
}));

vi.mock("~/UI/atoms/DatePicker/DatePicket", () => ({
  default: ({ title, disabled, value, ...props }: any) => (
    <div data-testid={`datepicker-${title}`}>
      <label>{title}</label>
      <input disabled={disabled} value={value || ""} readOnly />
    </div>
  ),
}));

import DatosApoderado from "~/routes/dashboard.datos-del-apoderado";

describe("Datos del Apoderado", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    Object.assign(mockGetDetails, createApiMock());
    Object.assign(mockGetShareholderDetails, createApiMock());
    Object.assign(mockGetChanges, createApiMock());
    Object.assign(mockRequestChange, createApiMock());
  });

  it("renderiza el título 'Datos del apoderado'", () => {
    const { Wrapper } = createAuthWrapper();
    render(<Wrapper><DatosApoderado /></Wrapper>);
    expect(screen.getByText("Datos del apoderado")).toBeInTheDocument();
  });

  it("renderiza los campos del formulario del apoderado", () => {
    const { Wrapper } = createAuthWrapper();
    render(<Wrapper><DatosApoderado /></Wrapper>);
    expect(screen.getAllByText("Email").length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText("Teléfono")).toBeInTheDocument();
    expect(screen.getAllByText("Domicilio").length).toBeGreaterThanOrEqual(1);
  });

  it("llama a las APIs al montar el componente", () => {
    const { Wrapper } = createAuthWrapper();
    render(<Wrapper><DatosApoderado /></Wrapper>);
    expect(mockGetDetails.execute).toHaveBeenCalled();
    expect(mockGetShareholderDetails.execute).toHaveBeenCalled();
  });

  it("renderiza el botón de solicitud de edición", () => {
    const { Wrapper } = createAuthWrapper();
    render(<Wrapper><DatosApoderado /></Wrapper>);
    const buttons = screen.getAllByText("Solicitud de edición de datos");
    expect(buttons.length).toBeGreaterThanOrEqual(1);
  });

  it("muestra el enlace a acciones@sercor.cl", () => {
    const { Wrapper } = createAuthWrapper();
    render(<Wrapper><DatosApoderado /></Wrapper>);
    const link = screen.getByText("acciones@sercor.cl");
    expect(link).toBeInTheDocument();
    expect(link).toHaveAttribute("href", "mailto:acciones@sercor.cl");
  });

  it("muestra texto de confirmación en el modal", () => {
    const { Wrapper } = createAuthWrapper();
    render(<Wrapper><DatosApoderado /></Wrapper>);
    expect(
      screen.getByText("¿Está seguro que desea enviar una solicitud para cambiar sus datos?"),
    ).toBeInTheDocument();
  });
});
