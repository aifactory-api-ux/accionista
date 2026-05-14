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
const mockCertDividends = createApiMock();

vi.mock("~/api/Consulta.api", () => ({
  useGetSelectData: () => mockGetSelectData,
  usePostConsultaDividendos: () => mockPostConsulta,
  useCertificateDividends: () => mockCertDividends,
  useDownloadCertificateDividends: () => createApiMock(),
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

vi.mock("~/UI/molecules", () => ({
  InfoBox: ({ title, message }: any) => (
    <div data-testid="info-box"><span>{title}</span><span>{typeof message === "string" ? message : ""}</span></div>
  ),
}));

import CertDividendosApoderado from "~/routes/dashboard.certificados-apoderado.certificado-de-dividendos";

describe("Certificado de Dividendos (Apoderado)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    Object.assign(mockGetSelectData, createApiMock());
    Object.assign(mockPostConsulta, createApiMock());
    Object.assign(mockCertDividends, createApiMock());
  });

  it("renderiza el título", () => {
    const { Wrapper } = createAuthWrapper();
    render(<Wrapper><CertDividendosApoderado /></Wrapper>);
    expect(screen.getByText("Certificado de dividendos")).toBeInTheDocument();
  });

  it("renderiza los 4 selectores", () => {
    const { Wrapper } = createAuthWrapper();
    render(<Wrapper><CertDividendosApoderado /></Wrapper>);
    expect(screen.getByText("Empresa")).toBeInTheDocument();
    expect(screen.getByText("Desde")).toBeInTheDocument();
    expect(screen.getByText("Hasta")).toBeInTheDocument();
    expect(screen.getByText("Dividendo")).toBeInTheDocument();
  });

  it("renderiza el botón Buscar", () => {
    const { Wrapper } = createAuthWrapper();
    render(<Wrapper><CertDividendosApoderado /></Wrapper>);
    expect(screen.getByText("Buscar")).toBeInTheDocument();
  });

  it("llama a getSelectData al montar", () => {
    const { Wrapper } = createAuthWrapper();
    render(<Wrapper><CertDividendosApoderado /></Wrapper>);
    expect(mockGetSelectData.execute).toHaveBeenCalled();
  });

  it("no muestra iframe sin datos", () => {
    const { Wrapper } = createAuthWrapper();
    const { container } = render(<Wrapper><CertDividendosApoderado /></Wrapper>);
    expect(container.querySelector("iframe")).not.toBeInTheDocument();
  });

  it("muestra mensaje cuando no hay dividendos", () => {
    Object.assign(mockPostConsulta, createApiMock({ success: true, data: [] }));
    const { Wrapper } = createAuthWrapper();
    render(<Wrapper><CertDividendosApoderado /></Wrapper>);
    expect(screen.getByTestId("info-box")).toBeInTheDocument();
  });
});
