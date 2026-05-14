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

vi.mock("~/api/ShareholdersMeetingDate.api", () => ({
  useCreateShareholdersMeetingDate: () => mockCreate,
  useGetShareholdersMeetingDate: () => mockGet,
  useDeleteShareholdersMeetingDate: () => mockDelete,
  useGetSLShareholdersMeetingDate: () => mockSL,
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
  InfoBox: ({ title }: any) => <div data-testid="info-box"><span>{title}</span></div>,
  Pagination: ({ currentPage, pages }: any) => <div data-testid="pagination" />,
  InputFile: ({ title, ...props }: any) => <div><label>{title}</label><input type="file" /></div>,
}));

import FechaJunta from "~/routes/dashboard.mantenedor.fecha-de-junta-accionista";

describe("Mantenedor Fecha de Junta Accionista", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    Object.assign(mockCreate, createApiMock());
    Object.assign(mockGet, createApiMock());
    Object.assign(mockDelete, createApiMock());
    Object.assign(mockSL, createApiMock());
  });

  it("renderiza el título", () => {
    render(<FechaJunta />);
    expect(screen.getByText("Fecha de juntas accionistas")).toBeInTheDocument();
  });

  it("renderiza sección de nueva fecha", () => {
    render(<FechaJunta />);
    expect(screen.getByText("Nueva fecha de juntas accionistas")).toBeInTheDocument();
  });

  it("renderiza botones Cancelar y Guardar", () => {
    render(<FechaJunta />);
    expect(screen.getAllByText("Cancelar").length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText("Guardar").length).toBeGreaterThanOrEqual(1);
  });

  it("llama a la API al montar", () => {
    render(<FechaJunta />);
    expect(mockSL.execute).toHaveBeenCalled();
  });
});
