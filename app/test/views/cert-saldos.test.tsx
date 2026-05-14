import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { createAuthWrapper, createApiMock } from "../helpers/viewMocks";

vi.mock("@remix-run/react", () => ({
  useNavigate: () => vi.fn(),
  useSearchParams: () => [new URLSearchParams(), vi.fn()],
  Link: ({ children, to }: any) => <a href={to}>{children}</a>,
}));

const mockGetBalance = createApiMock();

vi.mock("~/api/ConsultationBalance", () => ({
  useGetConsultationBalance: () => mockGetBalance,
}));

vi.mock("~/UI/atoms/Button/Button", () => ({
  default: ({ children, onClick, isLoading, ...props }: any) => (
    <button onClick={onClick} type={props.type || "button"}>
      {isLoading ? "Cargando..." : children}
    </button>
  ),
}));

vi.mock("~/UI/molecules", () => ({
  InfoBox: ({ title, message }: any) => (
    <div data-testid="info-box"><span>{title}</span></div>
  ),
}));

import CertSaldos from "~/routes/dashboard.certificados.certificado-de-saldos";

describe("Certificado de Saldos", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    Object.assign(mockGetBalance, createApiMock());
  });

  it("renderiza el título", () => {
    const { Wrapper } = createAuthWrapper();
    render(<Wrapper><CertSaldos /></Wrapper>);
    expect(screen.getByText("Certificado de saldo")).toBeInTheDocument();
  });

  it("ejecuta la API al montar", () => {
    const { Wrapper } = createAuthWrapper();
    render(<Wrapper><CertSaldos /></Wrapper>);
    expect(mockGetBalance.execute).toHaveBeenCalled();
  });

  it("muestra loader cuando está cargando", () => {
    Object.assign(mockGetBalance, createApiMock({ loading: true }));
    const { Wrapper } = createAuthWrapper();
    const { container } = render(<Wrapper><CertSaldos /></Wrapper>);
    expect(container.querySelector(".loader")).toBeInTheDocument();
  });

  it("no muestra botón descargar si no hay PDF", () => {
    const { Wrapper } = createAuthWrapper();
    render(<Wrapper><CertSaldos /></Wrapper>);
    expect(screen.queryByText("Descargar certificado")).not.toBeInTheDocument();
  });

  it("no muestra iframe si no hay PDF", () => {
    const { Wrapper } = createAuthWrapper();
    const { container } = render(<Wrapper><CertSaldos /></Wrapper>);
    expect(container.querySelector("iframe")).not.toBeInTheDocument();
  });

  it("no muestra botón volver sin param accionista", () => {
    const { Wrapper } = createAuthWrapper();
    render(<Wrapper><CertSaldos /></Wrapper>);
    expect(screen.queryByTitle("Volver")).not.toBeInTheDocument();
  });
});
