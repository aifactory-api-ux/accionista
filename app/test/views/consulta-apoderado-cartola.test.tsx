import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { createAuthWrapper, createApiMock } from "../helpers/viewMocks";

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

import CartolaApoderado from "~/routes/dashboard.consultas-apoderado.cartola-de-movimientos-y-saldos";

describe("Cartola de Movimientos y Saldos (Apoderado)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    Object.assign(mockSLMovement, createApiMock());
    Object.assign(mockGetSummary, createApiMock());
    Object.assign(mockGetDetail, createApiMock());
    Object.assign(mockDownload, createApiMock());
  });

  it("renderiza el título", () => {
    const { Wrapper } = createAuthWrapper();
    render(<Wrapper><CartolaApoderado /></Wrapper>);
    expect(screen.getByText("Cartola de movimientos y saldos")).toBeInTheDocument();
  });

  it("renderiza selector de empresa y fechas", () => {
    const { Wrapper } = createAuthWrapper();
    render(<Wrapper><CartolaApoderado /></Wrapper>);
    expect(screen.getByText("Empresa")).toBeInTheDocument();
    expect(screen.getByText("Desde")).toBeInTheDocument();
    expect(screen.getByText("Hasta")).toBeInTheDocument();
  });

  it("renderiza el botón Buscar", () => {
    const { Wrapper } = createAuthWrapper();
    render(<Wrapper><CartolaApoderado /></Wrapper>);
    expect(screen.getByText("Buscar")).toBeInTheDocument();
  });

  it("llama a la API al montar para cargar empresas", () => {
    const { Wrapper } = createAuthWrapper();
    render(<Wrapper><CartolaApoderado /></Wrapper>);
    expect(mockSLMovement.execute).toHaveBeenCalled();
  });

  it("no muestra tabla si no hay datos", () => {
    const { Wrapper } = createAuthWrapper();
    render(<Wrapper><CartolaApoderado /></Wrapper>);
    expect(screen.queryByTestId("basic-table")).not.toBeInTheDocument();
  });

  it("muestra loader cuando está cargando resumen", () => {
    Object.assign(mockGetSummary, createApiMock({ loading: true }));
    const { Wrapper } = createAuthWrapper();
    const { container } = render(<Wrapper><CartolaApoderado /></Wrapper>);
    expect(container.querySelector(".loader")).toBeInTheDocument();
  });
});
