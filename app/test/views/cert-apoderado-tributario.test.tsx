import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { createAuthWrapper, createApiMock } from "../helpers/viewMocks";

vi.mock("@remix-run/react", () => ({
  useNavigate: () => vi.fn(),
  useSearchParams: () => [new URLSearchParams(), vi.fn()],
  Link: ({ children, to }: any) => <a href={to}>{children}</a>,
}));

const mockSLTax = createApiMock();
const mockGetTax = createApiMock();

vi.mock("~/api/TaxCertificate.api", () => ({
  useGetSLTaxCertificate: () => mockSLTax,
  useGetTaxCertificate: () => mockGetTax,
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

import CertTributarioApoderado from "~/routes/dashboard.certificados-apoderado.certificado-tributario";

describe("Certificado Tributario (Apoderado)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    Object.assign(mockSLTax, createApiMock());
    Object.assign(mockGetTax, createApiMock());
  });

  it("renderiza el título", () => {
    const { Wrapper } = createAuthWrapper();
    render(<Wrapper><CertTributarioApoderado /></Wrapper>);
    expect(screen.getByText("Certificado tributario")).toBeInTheDocument();
  });

  it("renderiza selectores de Año tributario y Empresa", () => {
    const { Wrapper } = createAuthWrapper();
    render(<Wrapper><CertTributarioApoderado /></Wrapper>);
    expect(screen.getByText("Año tributario")).toBeInTheDocument();
    expect(screen.getByText("Empresa")).toBeInTheDocument();
  });

  it("renderiza el botón Buscar", () => {
    const { Wrapper } = createAuthWrapper();
    render(<Wrapper><CertTributarioApoderado /></Wrapper>);
    expect(screen.getByText("Buscar")).toBeInTheDocument();
  });

  it("llama a la API al montar", () => {
    const { Wrapper } = createAuthWrapper();
    render(<Wrapper><CertTributarioApoderado /></Wrapper>);
    expect(mockSLTax.execute).toHaveBeenCalled();
  });

  it("muestra loader cuando está cargando", () => {
    Object.assign(mockGetTax, createApiMock({ loading: true }));
    const { Wrapper } = createAuthWrapper();
    const { container } = render(<Wrapper><CertTributarioApoderado /></Wrapper>);
    expect(container.querySelector(".loader")).toBeInTheDocument();
  });

  it("no muestra iframe sin datos", () => {
    const { Wrapper } = createAuthWrapper();
    const { container } = render(<Wrapper><CertTributarioApoderado /></Wrapper>);
    expect(container.querySelector("iframe")).not.toBeInTheDocument();
  });

  it("muestra texto de solicitud de certificados anteriores", () => {
    const { Wrapper } = createAuthWrapper();
    render(<Wrapper><CertTributarioApoderado /></Wrapper>);
    expect(screen.getByText("acciones@sercor.cl")).toBeInTheDocument();
  });

  it("muestra mensaje cuando no hay certificado disponible", () => {
    Object.assign(mockGetTax, createApiMock({ success: true, loading: false }));
    const { Wrapper } = createAuthWrapper();
    render(<Wrapper><CertTributarioApoderado /></Wrapper>);
    expect(screen.getByTestId("info-box")).toBeInTheDocument();
  });
});
