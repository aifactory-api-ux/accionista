import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { createApiMock } from "../helpers/viewMocks";

vi.mock("@remix-run/react", () => ({
  useNavigate: () => vi.fn(),
  Link: ({ children, to }: any) => <a href={to}>{children}</a>,
}));

const mockSLCommunications = createApiMock();
const mockGetCommunications = createApiMock();

vi.mock("~/api", () => ({
  useSLEssentialFacts: () => createApiMock(),
}));

vi.mock("~/api/ShareholderCommunications.api", () => ({
  useGetShareholderCommunications: () => mockGetCommunications,
  useSLComunications: () => mockSLCommunications,
}));

vi.mock("~/UI/atoms/Select/SimpleSelect", () => ({
  default: ({ title, ...props }: any) => (
    <div><label>{title}</label><select {...props} /></div>
  ),
}));

vi.mock("~/UI/molecules", () => ({
  InfoBox: ({ title, message, type }: any) => (
    <div data-testid={`info-box-${type || "default"}`}><span>{title}</span></div>
  ),
  Pagination: ({ currentPage, pages }: any) => (
    <div data-testid="pagination">Página {currentPage} de {pages}</div>
  ),
}));

import Comunicaciones from "~/routes/dashboard.comunicaciones-enviadas-al-accionista";

describe("Comunicaciones Enviadas al Accionista", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    Object.assign(mockSLCommunications, createApiMock());
    Object.assign(mockGetCommunications, createApiMock());
  });

  it("renderiza el título", () => {
    render(<Comunicaciones />);
    expect(screen.getByText("Comunicaciones enviadas al accionista")).toBeInTheDocument();
  });

  it("renderiza el selector de empresa", () => {
    render(<Comunicaciones />);
    expect(screen.getByText("Empresa")).toBeInTheDocument();
  });

  it("llama a las APIs al montar", () => {
    render(<Comunicaciones />);
    expect(mockSLCommunications.execute).toHaveBeenCalled();
  });

  it("muestra loader cuando está cargando", () => {
    Object.assign(mockGetCommunications, createApiMock({ loading: true }));
    const { container } = render(<Comunicaciones />);
    expect(container.querySelector(".loader")).toBeInTheDocument();
  });

  it("muestra mensaje cuando no hay comunicaciones", () => {
    Object.assign(mockGetCommunications, createApiMock({
      success: true,
      data: { data: [] },
    }));
    render(<Comunicaciones />);
    expect(screen.getByTestId("info-box-error")).toBeInTheDocument();
  });

  it("muestra texto explicativo sobre la funcionalidad", () => {
    render(<Comunicaciones />);
    expect(screen.getByText(/podr.* visualizar las comunicaciones/i)).toBeInTheDocument();
  });
});
