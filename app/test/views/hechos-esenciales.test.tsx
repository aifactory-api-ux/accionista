import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { createApiMock } from "../helpers/viewMocks";

vi.mock("@remix-run/react", () => ({
  useNavigate: () => vi.fn(),
  Link: ({ children, to }: any) => <a href={to}>{children}</a>,
}));

const mockSLFacts = createApiMock();
const mockGetFacts = createApiMock();

vi.mock("~/api", () => ({
  useSLEssentialFacts: () => mockSLFacts,
  useGetEssentialFactsByCompany: () => mockGetFacts,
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

import HechosEsenciales from "~/routes/dashboard.hechos-esenciales";

describe("Hechos Esenciales", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    Object.assign(mockSLFacts, createApiMock());
    Object.assign(mockGetFacts, createApiMock());
  });

  it("renderiza el título", () => {
    render(<HechosEsenciales />);
    expect(screen.getByText("Hechos esenciales")).toBeInTheDocument();
  });

  it("renderiza el selector de empresa", () => {
    render(<HechosEsenciales />);
    expect(screen.getByText("Empresa")).toBeInTheDocument();
  });

  it("llama a la API de empresas al montar", () => {
    render(<HechosEsenciales />);
    expect(mockSLFacts.execute).toHaveBeenCalled();
  });

  it("muestra loader cuando está cargando", () => {
    Object.assign(mockGetFacts, createApiMock({ loading: true }));
    const { container } = render(<HechosEsenciales />);
    expect(container.querySelector(".loader")).toBeInTheDocument();
  });

  it("muestra mensaje de error cuando no hay hechos esenciales", () => {
    Object.assign(mockGetFacts, createApiMock({ success: true, data: [] }));
    render(<HechosEsenciales />);
    expect(screen.getByTestId("info-box-error")).toBeInTheDocument();
  });
});
