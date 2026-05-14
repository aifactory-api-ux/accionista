import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { createApiMock } from "../helpers/viewMocks";

vi.mock("@remix-run/react", () => ({
  useNavigate: () => vi.fn(),
  useSearchParams: () => [new URLSearchParams(), vi.fn()],
  Link: ({ children, to }: any) => <a href={to}>{children}</a>,
}));

const mockGetDetails = createApiMock();
const mockGetChanges = createApiMock();
const mockRequestChange = createApiMock();

vi.mock("~/api", () => ({
  useGetUserDataDetails: () => mockGetDetails,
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

import DatosAccionista from "~/routes/dashboard.datos-del-accionista";

describe("Datos del Accionista", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    Object.assign(mockGetDetails, createApiMock());
    Object.assign(mockGetChanges, createApiMock());
    Object.assign(mockRequestChange, createApiMock());
  });

  it("renderiza el título 'Datos del accionista'", () => {
    render(<DatosAccionista />);
    expect(screen.getByText("Datos del accionista")).toBeInTheDocument();
  });

  it("renderiza los 9 campos del formulario", () => {
    render(<DatosAccionista />);

    expect(screen.getByText("Nombre")).toBeInTheDocument();
    expect(screen.getByText("RUT")).toBeInTheDocument();
    expect(screen.getByText("Fecha de Nacimiento")).toBeInTheDocument();
    expect(screen.getByText("Domicilio")).toBeInTheDocument();
    expect(screen.getByText("Comuna")).toBeInTheDocument();
    expect(screen.getByText("Ciudad")).toBeInTheDocument();
    expect(screen.getByText("Email")).toBeInTheDocument();
    expect(screen.getByText("Teléfono fijo")).toBeInTheDocument();
    expect(screen.getByText("Celular")).toBeInTheDocument();
  });

  it("los campos Nombre y RUT están siempre deshabilitados", () => {
    render(<DatosAccionista />);

    const nombreInput = screen.getByTestId("input-Nombre").querySelector("input");
    const rutInput = screen.getByTestId("input-RUT").querySelector("input");

    expect(nombreInput).toBeDisabled();
    expect(rutInput).toBeDisabled();
  });

  it("los campos editables están deshabilitados por defecto", () => {
    render(<DatosAccionista />);

    const domicilioInput = screen.getByTestId("input-Domicilio").querySelector("input");
    const emailInput = screen.getByTestId("input-Email").querySelector("input");

    expect(domicilioInput).toBeDisabled();
    expect(emailInput).toBeDisabled();
  });

  it("renderiza el botón de solicitud de edición", () => {
    render(<DatosAccionista />);
    const buttons = screen.getAllByText("Solicitud de edición de datos");
    // El texto aparece en el botón y en el título del modal oculto
    expect(buttons.length).toBeGreaterThanOrEqual(1);
  });

  it("cambia el título al activar modo edición", () => {
    render(<DatosAccionista />);

    // Click en el botón (el primero con ese texto, que es el <p> dentro del button)
    const btn = screen.getAllByText("Solicitud de edición de datos")[0];
    fireEvent.click(btn.closest("button")!);

    expect(
      screen.getByText("Proceso de solicitud de actualización de datos"),
    ).toBeInTheDocument();
  });

  it("cambia el texto del botón al activar modo edición", () => {
    render(<DatosAccionista />);

    const btn = screen.getAllByText("Solicitud de edición de datos")[0];
    fireEvent.click(btn.closest("button")!);

    expect(
      screen.getByText("Enviar solicitud de edición de datos"),
    ).toBeInTheDocument();
  });

  it("llama a las APIs al montar el componente", () => {
    render(<DatosAccionista />);

    expect(mockGetDetails.execute).toHaveBeenCalled();
    expect(mockGetChanges.execute).toHaveBeenCalled();
  });

  it("muestra el enlace a acciones@sercor.cl", () => {
    render(<DatosAccionista />);

    const link = screen.getByText("acciones@sercor.cl");
    expect(link).toBeInTheDocument();
    expect(link).toHaveAttribute("href", "mailto:acciones@sercor.cl");
  });

  it("muestra hints de campos no modificables", () => {
    render(<DatosAccionista />);

    expect(screen.getByTestId("hint-Nombre")).toBeInTheDocument();
    expect(screen.getByTestId("hint-RUT")).toBeInTheDocument();
  });

  it("muestra el botón Continuar en el modal de confirmación", () => {
    render(<DatosAccionista />);

    // El modal tiene el botón "Continuar" (oculto por CSS class "hidden")
    expect(screen.getByText("Continuar")).toBeInTheDocument();
  });

  it("muestra texto de confirmación en el modal", () => {
    render(<DatosAccionista />);

    expect(
      screen.getByText("¿Está seguro que desea enviar una solicitud para cambiar sus datos?"),
    ).toBeInTheDocument();
  });
});
