import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { createAuthWrapper, createApiMock } from "../helpers/viewMocks";

vi.mock("@remix-run/react", () => ({
  useNavigate: () => vi.fn(),
  useSearchParams: () => [new URLSearchParams(), vi.fn()],
  Link: ({ children, to }: any) => <a href={to}>{children}</a>,
}));

const mockSLTitles = createApiMock();
const mockGetTitle = createApiMock();

vi.mock("~/api/CheckLocationTitles", () => ({
  useGetSLCheckLocationTitles: () => mockSLTitles,
  useGetCheckLocationTitle: () => mockGetTitle,
}));

vi.mock("~/UI/atoms/Button/Button", () => ({
  default: ({ children, onClick, ...props }: any) => (
    <button onClick={onClick} type={props.type || "button"}>{children}</button>
  ),
}));

vi.mock("~/UI/atoms/Select/SimpleSelect", () => ({
  default: ({ title, ...props }: any) => (
    <div><label>{title}</label><select {...props} /></div>
  ),
}));

vi.mock("~/UI/molecules", () => ({
  InfoBox: ({ title, message }: any) => (
    <div data-testid="info-box"><span>{title}</span><span>{message}</span></div>
  ),
}));

vi.mock("~/UI/organisms/Tables/BasicTable", () => ({
  default: ({ data }: any) => (
    <table data-testid="basic-table">
      <thead><tr>{data.columns.map((c: any) => <th key={c.key}>{c.head}</th>)}</tr></thead>
    </table>
  ),
}));

import UbicacionTitulosApoderado from "~/routes/dashboard.consultas-apoderado.consulta-de-ubicacion-de-los-titulos";

describe("Consulta de Ubicación de Títulos (Apoderado)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    Object.assign(mockSLTitles, createApiMock());
    Object.assign(mockGetTitle, createApiMock());
  });

  it("renderiza el título", () => {
    const { Wrapper } = createAuthWrapper();
    render(<Wrapper><UbicacionTitulosApoderado /></Wrapper>);
    expect(screen.getByText("Consulta de ubicación de los títulos")).toBeInTheDocument();
  });

  it("renderiza selector de empresa y botón buscar", () => {
    const { Wrapper } = createAuthWrapper();
    render(<Wrapper><UbicacionTitulosApoderado /></Wrapper>);
    expect(screen.getByText("Empresa")).toBeInTheDocument();
    expect(screen.getByText("Buscar")).toBeInTheDocument();
  });

  it("llama a execute al montar para cargar empresas", () => {
    const { Wrapper } = createAuthWrapper();
    render(<Wrapper><UbicacionTitulosApoderado /></Wrapper>);
    expect(mockSLTitles.execute).toHaveBeenCalled();
  });

  it("muestra loader cuando está consultando", () => {
    Object.assign(mockGetTitle, createApiMock({ loading: true }));
    const { Wrapper } = createAuthWrapper();
    const { container } = render(<Wrapper><UbicacionTitulosApoderado /></Wrapper>);
    expect(container.querySelector(".loader")).toBeInTheDocument();
  });

  it("no muestra tabla si no hay datos", () => {
    const { Wrapper } = createAuthWrapper();
    render(<Wrapper><UbicacionTitulosApoderado /></Wrapper>);
    expect(screen.queryByTestId("basic-table")).not.toBeInTheDocument();
  });

  it("muestra mensaje cuando no hay saldo de acciones", () => {
    Object.assign(mockGetTitle, createApiMock({ success: true }));
    const { Wrapper } = createAuthWrapper();
    render(<Wrapper><UbicacionTitulosApoderado /></Wrapper>);
    expect(screen.getByText("No posee saldo de acciones a la fecha")).toBeInTheDocument();
  });
});
