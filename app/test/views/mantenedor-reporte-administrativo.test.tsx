import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { createApiMock } from "../helpers/viewMocks";

vi.mock("@remix-run/react", () => ({
  useNavigate: () => vi.fn(),
  useLocation: () => ({ search: "", pathname: "/" }),
  useSearchParams: () => [new URLSearchParams(), vi.fn()],
  Link: ({ children, to }: any) => <a href={to}>{children}</a>,
}));

const mockGetReports = createApiMock();
const mockGetAllReports = createApiMock();

vi.mock("~/api/Users.api", () => ({
  useGetAdminReports: () => mockGetReports,
  useGetAllAdminReports: () => mockGetAllReports,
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
  Pagination: () => <div data-testid="pagination" />,
  InfoBox: ({ title }: any) => <div data-testid="info-box"><span>{title}</span></div>,
}));

import ReporteAdmin from "~/routes/dashboard.mantenedor.reporte-administrativo";

describe("Reporte Administrativo", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    Object.assign(mockGetReports, createApiMock());
    Object.assign(mockGetAllReports, createApiMock());
  });

  it("renderiza el título", () => {
    render(<ReporteAdmin />);
    expect(screen.getByText("Reporte administrativo")).toBeInTheDocument();
  });

  it("renderiza descripción", () => {
    render(<ReporteAdmin />);
    expect(screen.getByText(/Ingresar filtros de busqueda/)).toBeInTheDocument();
  });

  it("renderiza campos de filtro", () => {
    render(<ReporteAdmin />);
    expect(screen.getByText("Tipo de reporte")).toBeInTheDocument();
    // "Estado" is conditionally rendered only when reportType === "acceso"
    expect(screen.getByText("Desde")).toBeInTheDocument();
    expect(screen.getByText("Hasta")).toBeInTheDocument();
  });

  it("renderiza el botón Buscar", () => {
    render(<ReporteAdmin />);
    expect(screen.getByText("Buscar")).toBeInTheDocument();
  });
});
