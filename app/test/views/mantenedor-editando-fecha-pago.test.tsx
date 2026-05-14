import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { createApiMock } from "../helpers/viewMocks";

vi.mock("@remix-run/react", () => ({
  useNavigate: () => vi.fn(),
  useSearchParams: () => [new URLSearchParams("id=1"), vi.fn()],
  Link: ({ children, to }: any) => <a href={to}>{children}</a>,
}));

const mockGetById = createApiMock();
const mockSL = createApiMock();
const mockUpdate = createApiMock();

vi.mock("~/api/DividendPaymentDate.api", () => ({
  useGetDividendPaymentDateById: () => mockGetById,
  useGetSLDividendPaymentDate: () => mockSL,
  useUpdateDividendPaymentDate: () => mockUpdate,
}));

vi.mock("~/UI/atoms/Select/SimpleSelect", () => ({
  default: ({ title, ...props }: any) => (
    <div><label>{title}</label><select {...props} /></div>
  ),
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

vi.mock("~/UI/atoms/DatePicker/DatePicket", () => ({
  default: ({ title, ...props }: any) => (
    <div><label>{title}</label><input type="date" /></div>
  ),
}));

import EditandoFechaPago from "~/routes/dashboard.mantenedor.editando-fecha-de-pago-dividendos";

describe("Editando Fecha de Pago Dividendos", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    Object.assign(mockGetById, createApiMock());
    Object.assign(mockSL, createApiMock());
    Object.assign(mockUpdate, createApiMock());
  });

  it("renderiza el título", () => {
    render(<EditandoFechaPago />);
    expect(screen.getByText("Editando fecha de pago dividendos")).toBeInTheDocument();
  });

  it("renderiza botones Cancelar y Guardar", () => {
    render(<EditandoFechaPago />);
    expect(screen.getByText("Cancelar")).toBeInTheDocument();
    expect(screen.getByText("Guardar")).toBeInTheDocument();
  });

  it("llama a la API al montar", () => {
    render(<EditandoFechaPago />);
    expect(mockSL.execute).toHaveBeenCalled();
  });
});
