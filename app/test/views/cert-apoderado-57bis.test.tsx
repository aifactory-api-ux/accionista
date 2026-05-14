import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { createAuthWrapper, createApiMock } from "../helpers/viewMocks";

vi.mock("@remix-run/react", () => ({
  useNavigate: () => vi.fn(),
  useSearchParams: () => [new URLSearchParams(), vi.fn()],
  Link: ({ children, to }: any) => <a href={to}>{children}</a>,
}));

const mockSL57Bis = createApiMock();
const mockGet57Bis = createApiMock();
const mockPost57Bis = createApiMock();

vi.mock("~/api/TaxCertificate57Bis.api", () => ({
  useGetSLTaxCertificate57Bis: () => mockSL57Bis,
  useGetTaxCertificate57Bis: () => mockGet57Bis,
  usePostTaxCertificate57Bis: () => mockPost57Bis,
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

import Cert57BisApoderado from "~/routes/dashboard.certificados-apoderado.certificado-tributario-inversiones-nuevo-57-bis";

describe("Certificado Tributario 57 Bis (Apoderado)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    Object.assign(mockSL57Bis, createApiMock());
    Object.assign(mockGet57Bis, createApiMock());
    Object.assign(mockPost57Bis, createApiMock());
  });

  it("renderiza el título", () => {
    const { Wrapper } = createAuthWrapper();
    render(<Wrapper><Cert57BisApoderado /></Wrapper>);
    expect(screen.getByText("Certificado tributario inversiones nuevo 57 bis.")).toBeInTheDocument();
  });

  it("renderiza selectores de Empresa y Año tributario", () => {
    const { Wrapper } = createAuthWrapper();
    render(<Wrapper><Cert57BisApoderado /></Wrapper>);
    expect(screen.getByText("Empresa")).toBeInTheDocument();
    expect(screen.getByText("Año tributario")).toBeInTheDocument();
  });

  it("renderiza el botón Buscar", () => {
    const { Wrapper } = createAuthWrapper();
    render(<Wrapper><Cert57BisApoderado /></Wrapper>);
    expect(screen.getByText("Buscar")).toBeInTheDocument();
  });

  it("llama a la API al montar", () => {
    const { Wrapper } = createAuthWrapper();
    render(<Wrapper><Cert57BisApoderado /></Wrapper>);
    expect(mockSL57Bis.execute).toHaveBeenCalled();
  });

  it("muestra loader cuando Get está cargando", () => {
    Object.assign(mockGet57Bis, createApiMock({ loading: true }));
    const { Wrapper } = createAuthWrapper();
    const { container } = render(<Wrapper><Cert57BisApoderado /></Wrapper>);
    expect(container.querySelector(".loader")).toBeInTheDocument();
  });

  it("muestra loader cuando Post está cargando", () => {
    Object.assign(mockPost57Bis, createApiMock({ loading: true }));
    const { Wrapper } = createAuthWrapper();
    const { container } = render(<Wrapper><Cert57BisApoderado /></Wrapper>);
    expect(container.querySelector(".loader")).toBeInTheDocument();
  });

  it("no muestra iframe sin datos", () => {
    const { Wrapper } = createAuthWrapper();
    const { container } = render(<Wrapper><Cert57BisApoderado /></Wrapper>);
    expect(container.querySelector("iframe")).not.toBeInTheDocument();
  });
});
