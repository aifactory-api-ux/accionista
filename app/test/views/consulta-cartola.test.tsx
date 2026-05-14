import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { createApiMock } from "../helpers/viewMocks";

vi.mock("@remix-run/react", () => ({
  useNavigate: () => vi.fn(),
  useSearchParams: () => [new URLSearchParams(), vi.fn()],
  Link: ({ children, to }: any) => <a href={to}>{children}</a>,
}));

const mockSLMovement = createApiMock();
const mockGetSummary = createApiMock();
const mockGetDetail = createApiMock();
const mockDownload = createApiMock();

vi.mock("~/api/MovementStatement", () => ({
  useGetSLMovementStatement: () => mockSLMovement,
  useGetMovementSummary: () => mockGetSummary,
  useGetMovementStatementDetail: () => mockGetDetail,
  useDownloadMovementStatement: () => mockDownload,
}));

vi.mock("~/UI/atoms/Select/SimpleSelect", () => ({
  default: ({ title, ...props }: any) => (
    <div><label>{title}</label><select {...props} /></div>
  ),
}));

vi.mock("~/UI/atoms/DatePicker/DatePicket", () => ({
  default: ({ title, ...props }: any) => (
    <div><label>{title}</label><input type="date" /></div>
  ),
}));

vi.mock("~/UI/atoms/Button/Button", () => ({
  default: ({ children, onClick, ...props }: any) => (
    <button onClick={onClick} type={props.type || "button"}>{children}</button>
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
  InfoBox: ({ title, message }: any) => (
    <div data-testid="info-box"><span>{title}</span></div>
  ),
}));

import Cartola from "~/routes/dashboard.consultas.cartola-de-movimientos-y-saldos";

describe("Cartola de Movimientos y Saldos", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    Object.assign(mockSLMovement, createApiMock());
    Object.assign(mockGetSummary, createApiMock());
    Object.assign(mockGetDetail, createApiMock());
    Object.assign(mockDownload, createApiMock());
  });

  it("renderiza el título", () => {
    render(<Cartola />);
    expect(screen.getByText("Cartola de movimientos y saldos")).toBeInTheDocument();
  });

  it("renderiza selector de empresa y fechas", () => {
    render(<Cartola />);
    expect(screen.getByText("Empresa")).toBeInTheDocument();
    expect(screen.getByText("Desde")).toBeInTheDocument();
    expect(screen.getByText("Hasta")).toBeInTheDocument();
  });

  it("renderiza el botón Buscar", () => {
    render(<Cartola />);
    expect(screen.getByText("Buscar")).toBeInTheDocument();
  });

  it("no llama a la API sin param accionista", () => {
    render(<Cartola />);
    expect(mockSLMovement.execute).not.toHaveBeenCalled();
  });

  it("no muestra tabla si no hay datos", () => {
    render(<Cartola />);
    expect(screen.queryByTestId("basic-table")).not.toBeInTheDocument();
  });

  it("muestra loader cuando está cargando resumen", () => {
    Object.assign(mockGetSummary, createApiMock({ loading: true }));
    const { container } = render(<Cartola />);
    expect(container.querySelector(".loader")).toBeInTheDocument();
  });
});
