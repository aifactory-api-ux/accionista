import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { createApiMock } from "../helpers/viewMocks";

vi.mock("@remix-run/react", () => ({
  useNavigate: () => vi.fn(),
  Link: ({ children, to }: any) => <a href={to}>{children}</a>,
}));

const mockGetDividendDate = createApiMock();

vi.mock("~/api/DividendPaymentDate.api", () => ({
  useGetDividendPaymentDate: () => mockGetDividendDate,
}));

vi.mock("~/hooks", () => ({
  useDebounce: (value: any) => value,
}));

vi.mock("~/UI/atoms/Button/Button", () => ({
  default: ({ children, onClick, ...props }: any) => (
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

import FechaDividendo from "~/routes/dashboard.fecha-de-pago-de-dividendo";

describe("Fecha de Pago de Dividendos", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    Object.assign(mockGetDividendDate, createApiMock());
  });

  it("renderiza el título", () => {
    render(<FechaDividendo />);
    expect(screen.getByText("Fecha de pago de dividendos")).toBeInTheDocument();
  });

  it("renderiza el campo de búsqueda", () => {
    render(<FechaDividendo />);
    expect(screen.getByPlaceholderText("Buscar empresa")).toBeInTheDocument();
  });

  it("llama a la API al montar", () => {
    render(<FechaDividendo />);
    expect(mockGetDividendDate.execute).toHaveBeenCalled();
  });

  it("muestra loader cuando está cargando", () => {
    Object.assign(mockGetDividendDate, createApiMock({ loading: true }));
    const { container } = render(<FechaDividendo />);
    expect(container.querySelector(".loader")).toBeInTheDocument();
  });

  it("renderiza tabla con columnas correctas", () => {
    Object.assign(mockGetDividendDate, createApiMock({
      data: { total: 0, data: [] },
    }));
    render(<FechaDividendo />);
    expect(screen.getByText("Empresa")).toBeInTheDocument();
    expect(screen.getByText("Fecha de Pago")).toBeInTheDocument();
    expect(screen.getByText("Tipo de Dividendo")).toBeInTheDocument();
    expect(screen.getByText("Documento")).toBeInTheDocument();
  });

  it("renderiza paginación", () => {
    render(<FechaDividendo />);
    expect(screen.getByTestId("pagination")).toBeInTheDocument();
  });
});
