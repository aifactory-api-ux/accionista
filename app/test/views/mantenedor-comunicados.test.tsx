import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { createAuthWrapper, createApiMock } from "../helpers/viewMocks";

vi.mock("@remix-run/react", () => ({
  useNavigate: () => vi.fn(),
  useSearchParams: () => [new URLSearchParams(), vi.fn()],
  Link: ({ children, to }: any) => <a href={to}>{children}</a>,
}));

const mockCreateCom = createApiMock();
const mockGetCom = createApiMock();
const mockDeleteCom = createApiMock();
const mockSLCom = createApiMock();
const mockSLComFile = createApiMock();

vi.mock("~/api/ShareholderCommunications.api", () => ({
  useCreateComunication: () => mockCreateCom,
  useGetComunications: () => mockGetCom,
  useDeleteComunication: () => mockDeleteCom,
  useSLComunications: () => mockSLCom,
  useSLComunicationsOnlyFile: () => mockSLComFile,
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

import MantenedorComunicados from "~/routes/dashboard.mantenedor.comunicados-al-accionista";

describe("Mantenedor Comunicados al Accionista", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    Object.assign(mockCreateCom, createApiMock());
    Object.assign(mockGetCom, createApiMock());
    Object.assign(mockDeleteCom, createApiMock());
    Object.assign(mockSLCom, createApiMock());
    Object.assign(mockSLComFile, createApiMock());
  });

  it("renderiza el título", () => {
    render(<MantenedorComunicados />);
    expect(screen.getByText("Mantenedor comunicados al accionista")).toBeInTheDocument();
  });

  it("renderiza sección de nuevo comunicado", () => {
    render(<MantenedorComunicados />);
    expect(screen.getByText("Nuevo comunicado al accionista")).toBeInTheDocument();
  });

  it("renderiza campos del formulario", () => {
    render(<MantenedorComunicados />);
    expect(screen.getAllByText("Empresa").length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText("Descripción")).toBeInTheDocument();
  });

  it("renderiza botones Cancelar y Guardar", () => {
    render(<MantenedorComunicados />);
    expect(screen.getAllByText("Cancelar").length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText("Guardar").length).toBeGreaterThanOrEqual(1);
  });

  it("llama a la API al montar para cargar empresas", () => {
    render(<MantenedorComunicados />);
    expect(mockSLCom.execute).toHaveBeenCalled();
  });
});
