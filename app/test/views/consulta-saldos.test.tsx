import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { createAuthWrapper, createApiMock } from "../helpers/viewMocks";

// Mock Remix
vi.mock("@remix-run/react", () => ({
  useNavigate: () => vi.fn(),
  useSearchParams: () => [new URLSearchParams(), vi.fn()],
  Link: ({ children, to }: any) => <a href={to}>{children}</a>,
}));

// Mock API hooks
const mockSLBalance = createApiMock();
const mockPostBalance = createApiMock();
const mockGetBalance = createApiMock();

vi.mock("~/api/ConsultationBalance", () => ({
  useGetSLConsultationBalance: () => mockSLBalance,
  usePostConsultationBalance: () => mockPostBalance,
  useGetConsultationBalance: () => mockGetBalance,
}));

// Mock UI components
vi.mock("~/UI/atoms/Select/SimpleSelect", () => ({
  default: ({ title, options, ...props }: any) => (
    <div data-testid={`select-${title}`}>
      <label>{title}</label>
      <select {...props} data-testid={`select-input-${title}`}>
        {options?.map((opt: any) => (
          <option key={opt.cod} value={opt.cod}>
            {opt.val}
          </option>
        ))}
      </select>
    </div>
  ),
}));

vi.mock("~/UI/atoms/Button/Button", () => ({
  default: ({ children, onClick, isLoading, ...props }: any) => (
    <button onClick={onClick} type={props.type || "button"}>
      {isLoading ? "Cargando..." : children}
    </button>
  ),
}));

vi.mock("~/UI/organisms/Tables/BasicTable", () => ({
  default: ({ data }: any) => (
    <table data-testid="basic-table">
      <thead>
        <tr>
          {data.columns.map((col: any) => (
            <th key={col.key}>{col.head}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {data.rows.map((row: any, i: number) => (
          <tr key={i}>
            {data.columns.map((col: any) => (
              <td key={col.key}>{row[col.key]}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  ),
}));

vi.mock("~/UI/molecules", () => ({
  InfoBox: ({ title, message }: any) => (
    <div data-testid="info-box">
      <span>{title}</span>
      <span>{message}</span>
    </div>
  ),
  Pagination: ({ currentPage, pages, onChangePage }: any) => (
    <div data-testid="pagination">
      Página {currentPage} de {pages}
    </div>
  ),
}));

import ConsultaSaldos from "~/routes/dashboard.consultas.consulta-de-saldos";

describe("Consulta de Saldos", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    Object.assign(mockSLBalance, createApiMock());
    Object.assign(mockPostBalance, createApiMock());
    Object.assign(mockGetBalance, createApiMock());
  });

  it("renderiza el título correctamente", () => {
    const { Wrapper } = createAuthWrapper();
    render(
      <Wrapper>
        <ConsultaSaldos />
      </Wrapper>,
    );

    expect(screen.getByText("Consulta de saldos")).toBeInTheDocument();
  });

  it("renderiza el selector de empresa", () => {
    const { Wrapper } = createAuthWrapper();
    render(
      <Wrapper>
        <ConsultaSaldos />
      </Wrapper>,
    );

    expect(screen.getByText("Empresa")).toBeInTheDocument();
  });

  it("llama a execute para obtener las empresas al montar", () => {
    const { Wrapper } = createAuthWrapper();
    render(
      <Wrapper>
        <ConsultaSaldos />
      </Wrapper>,
    );

    expect(mockSLBalance.execute).toHaveBeenCalled();
  });

  it("muestra loader cuando la consulta está cargando", () => {
    Object.assign(mockPostBalance, createApiMock({ loading: true }));

    const { Wrapper } = createAuthWrapper();
    const { container } = render(
      <Wrapper>
        <ConsultaSaldos />
      </Wrapper>,
    );

    expect(container.querySelector(".loader")).toBeInTheDocument();
  });

  it("no muestra tabla ni descarga si no hay datos", () => {
    const { Wrapper } = createAuthWrapper();
    render(
      <Wrapper>
        <ConsultaSaldos />
      </Wrapper>,
    );

    expect(screen.queryByTestId("basic-table")).not.toBeInTheDocument();
    expect(screen.queryByText("Descargar certificado")).not.toBeInTheDocument();
  });

  it("no muestra botón volver si no hay param accionista", () => {
    const { Wrapper } = createAuthWrapper();
    render(
      <Wrapper>
        <ConsultaSaldos />
      </Wrapper>,
    );

    expect(screen.queryByTitle("Volver")).not.toBeInTheDocument();
  });
});
