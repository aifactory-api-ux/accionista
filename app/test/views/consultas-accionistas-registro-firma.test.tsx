import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { createAuthWrapper, createApiMock } from "../helpers/viewMocks";

vi.mock("@remix-run/react", () => ({
  useNavigate: () => vi.fn(),
  useLocation: () => ({ search: "?accionista=12345678-9&full_name=Test", pathname: "/" }),
  useSearchParams: () => [new URLSearchParams("accionista=12345678-9&full_name=Test"), vi.fn()],
  Link: ({ children, to }: any) => <a href={to}>{children}</a>,
}));

const mockShareholderRegistry = createApiMock();

vi.mock("~/api/ShareholderConsultation", () => ({
  useShareholderRegistry: () => mockShareholderRegistry,
}));

// Remove loader test - component doesn't show loader directly

vi.mock("~/UI/molecules", () => ({
  InfoBox: ({ title, message, type }: any) => (
    <div data-testid={`info-box-${type || "default"}`}><span>{title}</span></div>
  ),
}));

import RegistroFirma from "~/routes/dashboard.consultas-accionistas.registro-de-firma-del-accionista";

describe("Registro de Firma del Accionista", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    Object.assign(mockShareholderRegistry, createApiMock());
  });

  it("renderiza el título", () => {
    const { Wrapper } = createAuthWrapper();
    render(<Wrapper><RegistroFirma /></Wrapper>);
    expect(screen.getByText("Registro de firma del accionista")).toBeInTheDocument();
  });

  it("llama a la API al montar", () => {
    const { Wrapper } = createAuthWrapper();
    render(<Wrapper><RegistroFirma /></Wrapper>);
    expect(mockShareholderRegistry.execute).toHaveBeenCalled();
  });

  it("renderiza sin errores", () => {
    const { Wrapper } = createAuthWrapper();
    const { container } = render(<Wrapper><RegistroFirma /></Wrapper>);
    expect(container).toBeInTheDocument();
  });
});
