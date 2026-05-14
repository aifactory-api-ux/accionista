import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { createApiMock } from "../helpers/viewMocks";

vi.mock("@remix-run/react", () => ({
  useNavigate: () => vi.fn(),
  useSearchParams: () => [new URLSearchParams(), vi.fn()],
  Link: ({ children, to }: any) => <a href={to}>{children}</a>,
}));

const mockCreate = createApiMock();
const mockGet = createApiMock();
const mockDelete = createApiMock();
const mockSL = createApiMock();

vi.mock("~/api/DividendPaymentDate.api", () => ({
  useCreateDividendPaymentDate: () => mockCreate,
  useGetDividendPaymentDate: () => mockGet,
  useDeleteDividendPaymentDate: () => mockDelete,
  useGetSLDividendPaymentDate: () => mockSL,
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

vi.mock("~/UI/organisms/Tables/BasicTable", () => ({
  default: ({ data }: any) => (
    <table data-testid="basic-table">
      <thead><tr>{data.columns.map((c: any) => <th key={c.key}>{c.head}</th>)}</tr></thead>
    </table>
  ),
}));

vi.mock("~/UI/molecules", () => ({
  InfoBox: ({ title }: any) => <div data-testid="info-box"><span>{title}</span></div>,
  Pagination: ({ currentPage, pages }: any) => <div data-testid="pagination" />,
  InputFile: ({ title, ...props }: any) => <div><label>{title}</label><input type="file" /></div>,
}));

import FechaPago from "~/routes/dashboard.mantenedor.fecha-de-pago-dividendos";

describe("Mantenedor Fecha de Pago Dividendos", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    Object.assign(mockCreate, createApiMock());
    Object.assign(mockGet, createApiMock());
    Object.assign(mockDelete, createApiMock());
    Object.assign(mockSL, createApiMock());
  });

  it("renderiza el título", () => {
    render(<FechaPago />);
    expect(screen.getByText("Fecha de pago dividendos")).toBeInTheDocument();
  });

  it("renderiza sección de nueva fecha", () => {
    render(<FechaPago />);
    expect(screen.getByText("Nueva fecha de pago de dividendos")).toBeInTheDocument();
  });

  it("renderiza botones Cancelar y Guardar", () => {
    render(<FechaPago />);
    expect(screen.getAllByText("Cancelar").length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText("Guardar").length).toBeGreaterThanOrEqual(1);
  });

  it("llama a la API al montar", () => {
    render(<FechaPago />);
    expect(mockSL.execute).toHaveBeenCalled();
  });
});
