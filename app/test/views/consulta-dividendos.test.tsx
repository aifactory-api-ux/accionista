import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { createAuthWrapper, createApiMock } from "../helpers/viewMocks";

vi.mock("@remix-run/react", () => ({
  useNavigate: () => vi.fn(),
  useSearchParams: () => [new URLSearchParams(), vi.fn()],
  Link: ({ children, to }: any) => <a href={to}>{children}</a>,
}));

const mockGetSelectData = createApiMock();
const mockPostConsulta = createApiMock();
const mockDownloadCert = createApiMock();

vi.mock("~/api/Consulta.api", () => ({
  useGetSelectData: () => mockGetSelectData,
  usePostConsultaDividendos: () => mockPostConsulta,
  useDownloadCertificateDividends: () => mockDownloadCert,
}));

vi.mock("~/UI/atoms/Select/SimpleSelect", () => ({
  default: ({ title, options, ...props }: any) => (
    <div>
      <label>{title}</label>
      <select {...props}>
        {options?.map((opt: any) => (
          <option key={opt.cod} value={opt.cod}>{opt.val}</option>
        ))}
      </select>
    </div>
  ),
}));

vi.mock("~/UI/atoms/Button/Button", () => ({
  default: ({ children, onClick, skeleton, ...props }: any) => (
    <button onClick={onClick} type={props.type || "button"}>
      {children}
    </button>
  ),
}));

vi.mock("~/UI/organisms/Tables/BasicTable", () => ({
  default: ({ data }: any) => (
    <table data-testid="basic-table">
      <thead>
        <tr>{data.columns.map((c: any) => <th key={c.key}>{c.head}</th>)}</tr>
      </thead>
    </table>
  ),
}));

vi.mock("~/UI/molecules", () => ({
  InfoBox: ({ title, message }: any) => (
    <div data-testid="info-box"><span>{title}</span><span>{typeof message === "string" ? message : ""}</span></div>
  ),
  Pagination: ({ currentPage, pages }: any) => (
    <div data-testid="pagination">Página {currentPage} de {pages}</div>
  ),
}));

import ConsultaDividendos from "~/routes/dashboard.consultas.consulta-de-dividendos";

describe("Consulta de Dividendos", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    Object.assign(mockGetSelectData, createApiMock());
    Object.assign(mockPostConsulta, createApiMock());
    Object.assign(mockDownloadCert, createApiMock());
  });

  it("renderiza el título", () => {
    const { Wrapper } = createAuthWrapper();
    render(<Wrapper><ConsultaDividendos /></Wrapper>);
    expect(screen.getByText("Consulta de dividendos")).toBeInTheDocument();
  });

  it("renderiza los 4 selectores del formulario", () => {
    const { Wrapper } = createAuthWrapper();
    render(<Wrapper><ConsultaDividendos /></Wrapper>);

    expect(screen.getByText("Empresa")).toBeInTheDocument();
    expect(screen.getByText("Desde")).toBeInTheDocument();
    expect(screen.getByText("Hasta")).toBeInTheDocument();
    expect(screen.getByText("Dividendo")).toBeInTheDocument();
  });

  it("renderiza el botón Buscar", () => {
    const { Wrapper } = createAuthWrapper();
    render(<Wrapper><ConsultaDividendos /></Wrapper>);
    expect(screen.getByText("Buscar")).toBeInTheDocument();
  });

  it("llama a getSelectData al montar", () => {
    const { Wrapper } = createAuthWrapper();
    render(<Wrapper><ConsultaDividendos /></Wrapper>);
    expect(mockGetSelectData.execute).toHaveBeenCalled();
  });

  it("muestra loader cuando la consulta está cargando", () => {
    Object.assign(mockPostConsulta, createApiMock({ loading: true }));

    const { Wrapper } = createAuthWrapper();
    const { container } = render(<Wrapper><ConsultaDividendos /></Wrapper>);
    expect(container.querySelector(".loader")).toBeInTheDocument();
  });

  it("no muestra tabla si no hay resultados", () => {
    const { Wrapper } = createAuthWrapper();
    render(<Wrapper><ConsultaDividendos /></Wrapper>);
    expect(screen.queryByTestId("basic-table")).not.toBeInTheDocument();
  });

  it("muestra mensaje cuando la consulta exitosa no tiene dividendos", () => {
    Object.assign(mockPostConsulta, createApiMock({ success: true, data: [] }));

    const { Wrapper } = createAuthWrapper();
    render(<Wrapper><ConsultaDividendos /></Wrapper>);
    expect(screen.getByTestId("info-box")).toBeInTheDocument();
  });
});
