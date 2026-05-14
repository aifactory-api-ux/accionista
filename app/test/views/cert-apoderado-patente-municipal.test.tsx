import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { createAuthWrapper, createApiMock } from "../helpers/viewMocks";

vi.mock("@remix-run/react", () => ({
  useNavigate: () => vi.fn(),
  useSearchParams: () => [new URLSearchParams(), vi.fn()],
  Link: ({ children, to }: any) => <a href={to}>{children}</a>,
}));

const mockSLInvestment = createApiMock();
const mockGetInvestment = createApiMock();
const mockGetInvestmentInfo = createApiMock();

vi.mock("~/api/InvestmentCertificatePantent.api", () => ({
  useGetSLInvestmentCertificatePatent: () => mockSLInvestment,
  useGetInvestmentCertificatePatent: () => mockGetInvestment,
  useGetInvestmentCertificatePatentInfo: () => mockGetInvestmentInfo,
}));

vi.mock("~/UI/atoms/Select/SimpleSelect", () => ({
  default: ({ title, onSelect, ...props }: any) => (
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

import CertPatenteApoderado from "~/routes/dashboard.certificados-apoderado.certificado-de-inversion-para-patente-municipal";

describe("Certificado de Inversión para Patente Municipal (Apoderado)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    Object.assign(mockSLInvestment, createApiMock());
    Object.assign(mockGetInvestment, createApiMock());
    Object.assign(mockGetInvestmentInfo, createApiMock());
  });

  it("renderiza el título", () => {
    const { Wrapper } = createAuthWrapper();
    render(<Wrapper><CertPatenteApoderado /></Wrapper>);
    expect(screen.getByText(/certificado de inversi/i)).toBeInTheDocument();
  });

  it("renderiza selectores de Empresa y Año", () => {
    const { Wrapper } = createAuthWrapper();
    render(<Wrapper><CertPatenteApoderado /></Wrapper>);
    expect(screen.getByText("Empresa")).toBeInTheDocument();
    expect(screen.getByText("Año")).toBeInTheDocument();
  });

  it("renderiza el botón Buscar", () => {
    const { Wrapper } = createAuthWrapper();
    render(<Wrapper><CertPatenteApoderado /></Wrapper>);
    expect(screen.getByText("Buscar")).toBeInTheDocument();
  });

  it("llama a la API de empresas al montar", () => {
    const { Wrapper } = createAuthWrapper();
    render(<Wrapper><CertPatenteApoderado /></Wrapper>);
    expect(mockSLInvestment.execute).toHaveBeenCalled();
  });

  it("muestra loader cuando está cargando info", () => {
    Object.assign(mockGetInvestmentInfo, createApiMock({ loading: true }));
    const { Wrapper } = createAuthWrapper();
    const { container } = render(<Wrapper><CertPatenteApoderado /></Wrapper>);
    expect(container.querySelector(".loader")).toBeInTheDocument();
  });

  it("muestra loader cuando está cargando certificado", () => {
    Object.assign(mockGetInvestment, createApiMock({ loading: true }));
    const { Wrapper } = createAuthWrapper();
    const { container } = render(<Wrapper><CertPatenteApoderado /></Wrapper>);
    expect(container.querySelector(".loader")).toBeInTheDocument();
  });

  it("no muestra iframe sin datos", () => {
    const { Wrapper } = createAuthWrapper();
    const { container } = render(<Wrapper><CertPatenteApoderado /></Wrapper>);
    expect(container.querySelector("iframe")).not.toBeInTheDocument();
  });
});
