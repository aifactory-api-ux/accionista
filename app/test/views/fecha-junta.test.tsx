import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { createApiMock } from "../helpers/viewMocks";

vi.mock("@remix-run/react", () => ({
  useNavigate: () => vi.fn(),
  Link: ({ children, to }: any) => <a href={to}>{children}</a>,
}));

const mockGetMeetingDate = createApiMock();

vi.mock("~/api/ShareholdersMeetingDate.api", () => ({
  useGetShareholdersMeetingDate: () => mockGetMeetingDate,
}));

vi.mock("~/hooks", () => ({
  useDebounce: (value: any) => value,
}));

vi.mock("~/UI/atoms/Button/Button", () => ({
  default: ({ children, onClick, href, target, ...props }: any) => (
    <button onClick={onClick}>{children}</button>
  ),
}));

vi.mock("~/UI/atoms/Input/SimpleInput", () => ({
  default: ({ title, placeholder, endIcon, ...props }: any) => (
    <div data-testid="search-input">
      <input placeholder={placeholder} onChange={props.onChange} />
    </div>
  ),
}));

vi.mock("~/UI/molecules", () => ({
  Pagination: ({ currentPage, pages }: any) => (
    <div data-testid="pagination">Página {currentPage} de {pages}</div>
  ),
}));

vi.mock("~/UI/organisms/Tables/BasicTable", () => ({
  default: ({ data }: any) => (
    <table data-testid="basic-table">
      <thead>
        <tr>{data.columns.map((c: any) => <th key={c.key}>{c.head}</th>)}</tr>
      </thead>
    </table>
  ),
}));

import FechaJunta from "~/routes/dashboard.fecha-de-junta-de-accionista";

describe("Fecha de Junta de Accionistas", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    Object.assign(mockGetMeetingDate, createApiMock());
  });

  it("renderiza el título", () => {
    render(<FechaJunta />);
    expect(screen.getByText("Fecha junta de accionistas")).toBeInTheDocument();
  });

  it("renderiza el campo de búsqueda", () => {
    render(<FechaJunta />);
    expect(screen.getByPlaceholderText("Buscar empresa")).toBeInTheDocument();
  });

  it("llama a la API al montar", () => {
    render(<FechaJunta />);
    expect(mockGetMeetingDate.execute).toHaveBeenCalled();
  });

  it("muestra loader cuando está cargando", () => {
    Object.assign(mockGetMeetingDate, createApiMock({ loading: true }));
    const { container } = render(<FechaJunta />);
    expect(container.querySelector(".loader")).toBeInTheDocument();
  });

  it("renderiza tabla con columnas correctas", () => {
    Object.assign(mockGetMeetingDate, createApiMock({
      data: { total: 0, data: [] },
    }));
    render(<FechaJunta />);
    expect(screen.getByText("Empresa")).toBeInTheDocument();
    expect(screen.getByText("Fecha")).toBeInTheDocument();
    expect(screen.getByText("Tipo de Junta")).toBeInTheDocument();
    expect(screen.getByText("Documento")).toBeInTheDocument();
  });

  it("renderiza paginación", () => {
    render(<FechaJunta />);
    expect(screen.getByTestId("pagination")).toBeInTheDocument();
  });
});
