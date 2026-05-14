import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { createApiMock } from "../helpers/viewMocks";

vi.mock("@remix-run/react", () => ({
  useNavigate: () => vi.fn(),
  useLocation: () => ({ search: "", pathname: "/" }),
  useSearchParams: () => [new URLSearchParams(), vi.fn()],
  Link: ({ children, to }: any) => <a href={to}>{children}</a>,
}));

const mockGetRequestChanges = createApiMock();
const mockGetRequestChangesExport = createApiMock();

vi.mock("~/api/Users.api", () => ({
  useGetRequestChanges: () => mockGetRequestChanges,
  useGetRequestChangesForExport: () => mockGetRequestChangesExport,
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
}));

import SolicitudModifFicha from "~/routes/dashboard.mantenedor.solicitud-modif-ficha-accionista";

describe("Solicitud Modificación Ficha", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    Object.assign(mockGetRequestChanges, createApiMock());
    Object.assign(mockGetRequestChangesExport, createApiMock());
  });

  it("renderiza el título", () => {
    render(<SolicitudModifFicha />);
    expect(screen.getByText("Solicitud modificación ficha")).toBeInTheDocument();
  });

  it("renderiza campos de filtro", () => {
    render(<SolicitudModifFicha />);
    expect(screen.getByText("Estado de modificación")).toBeInTheDocument();
    expect(screen.getByText("Tipo de usuario")).toBeInTheDocument();
    expect(screen.getByText("Desde")).toBeInTheDocument();
    expect(screen.getByText("Hasta")).toBeInTheDocument();
  });

  it("renderiza el botón Buscar", () => {
    render(<SolicitudModifFicha />);
    expect(screen.getByText("Buscar")).toBeInTheDocument();
  });
});
