import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { createApiMock } from "../helpers/viewMocks";

vi.mock("@remix-run/react", () => ({
  useNavigate: () => vi.fn(),
  useSearchParams: () => [new URLSearchParams(), vi.fn()],
  Link: ({ children, to }: any) => <a href={to}>{children}</a>,
}));

const mockPost = createApiMock();
const mockGet = createApiMock();
const mockDelete = createApiMock();
const mockGetCompanies = createApiMock();
const mockUploadMassive = createApiMock();

vi.mock("~/api/CertificateIssuanceControl", () => ({
  usePostControlEmisionCertificados: () => mockPost,
  useGetControlEmisionCertificados: () => mockGet,
  useDeleteControlEmisionCertificados: () => mockDelete,
  useGetCompanies: () => mockGetCompanies,
  usePostUploadMassiveControlEmisionCertificados: () => mockUploadMassive,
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

vi.mock("~/UI/atoms/Input/SimpleInput", () => ({
  default: ({ title, ...props }: any) => (
    <div><label>{title}</label><input {...props} /></div>
  ),
}));

vi.mock("~/UI/atoms/DatePicker/DatePicket", () => ({
  default: ({ title, ...props }: any) => (
    <div><label>{title}</label><input type="date" /></div>
  ),
}));

vi.mock("~/UI/organisms/Tables/BasicTable", () => ({
  default: ({ data }: any) => (
    <table data-testid="basic-table">
      <thead><tr>{data.columns.map((c: any) => <th key={c.key}>{c.head}</th>)}</tr></thead>
    </table>
  ),
}));

vi.mock("~/UI/molecules", () => ({
  InfoBox: ({ title }: any) => <div data-testid="info-box"><span>{title}</span></div>,
  Pagination: ({ currentPage, pages }: any) => <div data-testid="pagination">Página {currentPage} de {pages}</div>,
  InputFile: ({ title, ...props }: any) => <div><label>{title}</label><input type="file" /></div>,
}));

import ControlLiberacion from "~/routes/dashboard.mantenedor.control-liberacion-certificados";

describe("Control Liberación Certificados", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    Object.assign(mockPost, createApiMock());
    Object.assign(mockGet, createApiMock());
    Object.assign(mockDelete, createApiMock());
    Object.assign(mockGetCompanies, createApiMock());
    Object.assign(mockUploadMassive, createApiMock());
  });

  it("renderiza el título", () => {
    render(<ControlLiberacion />);
    expect(screen.getAllByText("Control Liberación Certificados").length).toBeGreaterThanOrEqual(1);
  });

  it("renderiza sección de nuevo control", () => {
    render(<ControlLiberacion />);
    expect(screen.getByText("Nuevo Control Liberación Certificados")).toBeInTheDocument();
  });

  it("renderiza botones Cancelar y Guardar", () => {
    render(<ControlLiberacion />);
    expect(screen.getAllByText("Cancelar").length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText("Guardar").length).toBeGreaterThanOrEqual(1);
  });

  it("llama a la API al montar para cargar empresas", () => {
    render(<ControlLiberacion />);
    expect(mockGetCompanies.execute).toHaveBeenCalled();
  });
});
